import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'
import { useAuth } from './AuthContext'
import seedGames from '../data/games'
import seedCategories from '../data/categories'
import seedTransactions from '../data/transactions'
import seedReviews from '../data/reviews'
import asset from '../utils/assets'
import { validateRating } from '../utils/validators'

export const StoreContext = createContext(null)

const EMPTY_LIST = []
const EMPTY_MAP = new Map()
const EMPTY_RATING = { average: 0, count: 0, distribution: [0, 0, 0, 0, 0] }

const slugify = (text) =>
  String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')

const now = () => new Date().toISOString()

const normalizeGame = (game) =>
  game
    ? {
        ...game,
        cover: asset(game.cover),
        screenshots: Array.isArray(game.screenshots) ? game.screenshots.map((s) => asset(s)).filter(Boolean) : [],
      }
    : game

const normalizeTransaction = (txn) =>
  txn
    ? {
        ...txn,
        items: Array.isArray(txn.items)
          ? txn.items.map((it) => ({ ...it, cover: asset(it.cover) }))
          : [],
      }
    : txn

export default function StoreProvider({ children }) {
  const { currentUser } = useAuth()
  const isAdmin = currentUser?.role === 'Administrator'

  const [rawGames, setGames] = useLocalStorage('games', seedGames)
  const [categories, setCategories] = useLocalStorage('categories', seedCategories)
  const [rawTransactions, setTransactions] = useLocalStorage('transactions', seedTransactions)
  const [reviews, setReviews] = useLocalStorage('reviews', seedReviews)
  const [carts, setCarts] = useLocalStorage('carts', {})

  const games = useMemo(() => rawGames.map(normalizeGame), [rawGames])
  const transactions = useMemo(() => rawTransactions.map(normalizeTransaction), [rawTransactions])

  const gameMap = useMemo(() => new Map(games.map((g) => [g.id, g])), [games])
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
  // BR-02: only Published games are available to customers
  const publishedGames = useMemo(() => games.filter((g) => g.status === 'Published'), [games])

  const getGame = useCallback((id) => gameMap.get(id) ?? null, [gameMap])
  const getGenreNames = useCallback(
    (game) => (game?.genres ?? []).map((id) => categoryMap.get(id)?.name).filter(Boolean),
    [categoryMap],
  )

  /* ---------- Ratings (visible reviews only) ---------- */
  const ratings = useMemo(() => {
    const map = new Map()
    for (const r of reviews) {
      if (r.hidden) continue
      const entry = map.get(r.gameId) ?? { sum: 0, count: 0, distribution: [0, 0, 0, 0, 0] }
      entry.sum += r.rating
      entry.count += 1
      entry.distribution[r.rating - 1] += 1
      map.set(r.gameId, entry)
    }
    for (const entry of map.values()) entry.average = entry.sum / entry.count
    return map
  }, [reviews])
  const getRating = useCallback((gameId) => ratings.get(gameId) ?? EMPTY_RATING, [ratings])

  /* ---------- Ownership derived from Success transactions (BR-04) ---------- */
  const ownershipByUser = useMemo(() => {
    const map = new Map()
    const ordered = [...transactions].sort((a, b) => (a.updatedAt || a.createdAt).localeCompare(b.updatedAt || b.createdAt))
    for (const t of ordered) {
      if (t.status !== 'Success') continue
      const owned = map.get(t.userId) ?? new Map()
      for (const it of t.items) {
        if (!owned.has(it.gameId)) {
          owned.set(it.gameId, { purchasedAt: t.paidAt || t.updatedAt || t.createdAt, transactionId: t.id, item: it })
        }
      }
      map.set(t.userId, owned)
    }
    return map
  }, [transactions])

  const ownedMap = (currentUser && ownershipByUser.get(currentUser.id)) || EMPTY_MAP
  const isOwned = useCallback((gameId) => ownedMap.has(gameId), [ownedMap])
  const getOwnedGameIds = useCallback((userId) => [...(ownershipByUser.get(userId)?.keys() ?? [])], [ownershipByUser])

  const library = useMemo(
    () =>
      [...ownedMap.entries()]
        .map(([gameId, info]) => ({ gameId, game: gameMap.get(gameId) ?? null, ...info }))
        .sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt)),
    [ownedMap, gameMap],
  )

  /* ---------- Cart ---------- */
  const cartIds = (currentUser && carts[currentUser.id]) || EMPTY_LIST
  const cartItems = useMemo(
    () =>
      cartIds
        .map((id) => gameMap.get(id))
        .filter((g) => g && g.status === 'Published' && !ownedMap.has(g.id)),
    [cartIds, gameMap, ownedMap],
  )
  // BR-06: total is the sum of game prices
  const cartTotal = useMemo(() => cartItems.reduce((sum, g) => sum + g.price, 0), [cartItems])
  const isInCart = useCallback((gameId) => cartItems.some((g) => g.id === gameId), [cartItems])

  const addToCart = useCallback(
    (gameId) => {
      if (!currentUser) return { ok: false, reason: 'auth' }
      if (currentUser.role !== 'Customer') return { ok: false, reason: 'admin' }
      const game = gameMap.get(gameId)
      if (!game || game.status !== 'Published') return { ok: false, reason: 'unavailable' }
      if (game.comingSoon || String(game.releaseDate || '').toUpperCase() === 'TBD') return { ok: false, reason: 'unavailable' }
      if (ownedMap.has(gameId)) return { ok: false, reason: 'owned' } // BR-03, BR-12
      if (cartIds.includes(gameId)) return { ok: false, reason: 'duplicate' } // FR-09
      setCarts((c) => ({ ...c, [currentUser.id]: [...(c[currentUser.id] ?? []), gameId] }))
      return { ok: true, game }
    },
    [currentUser, gameMap, ownedMap, cartIds, setCarts],
  )

  const removeFromCart = useCallback(
    (gameId) => {
      if (!currentUser) return
      setCarts((c) => ({ ...c, [currentUser.id]: (c[currentUser.id] ?? []).filter((id) => id !== gameId) }))
    },
    [currentUser, setCarts],
  )

  /* ---------- Transactions ---------- */
  const userTransactions = useMemo(
    () =>
      currentUser
        ? transactions.filter((t) => t.userId === currentUser.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        : EMPTY_LIST,
    [transactions, currentUser],
  )

  const getTransaction = useCallback((id) => transactions.find((t) => t.id === id) ?? null, [transactions])

  /** FR-11: creates a Pending transaction for the given games. */
  const createTransaction = useCallback(
    ({ gameIds, paymentMethod, paymentChannel }) => {
      if (!currentUser || currentUser.role !== 'Customer') return { ok: false, error: 'Hanya customer yang dapat bertransaksi.' }
      const selected = gameIds.map((id) => gameMap.get(id)).filter(Boolean)
      if (selected.length === 0) return { ok: false, error: 'Tidak ada game untuk dibayar.' }
      if (selected.some((g) => g.status !== 'Published')) return { ok: false, error: 'Ada game yang tidak tersedia.' }
      if (selected.some((g) => ownedMap.has(g.id))) return { ok: false, error: 'Ada game yang sudah kamu miliki.' }
      const maxId = transactions.reduce((m, t) => Math.max(m, parseInt(t.id.replace(/\D/g, ''), 10) || 0), 0)
      const items = selected.map((g) => ({ gameId: g.id, title: g.title, price: g.price, cover: g.cover }))
      const createdAt = now()
      const transaction = {
        id: `TRX${String(maxId + 1).padStart(3, '0')}`,
        userId: currentUser.id,
        items,
        total: items.reduce((sum, i) => sum + i.price, 0),
        paymentMethod,
        paymentChannel,
        status: 'Pending',
        createdAt,
        updatedAt: createdAt,
      }
      setTransactions((list) => [transaction, ...list])
      return { ok: true, transaction }
    },
    [currentUser, gameMap, ownedMap, transactions, setTransactions],
  )

  const updatePendingPayment = useCallback(
    (id, { paymentMethod, paymentChannel }) => {
      setTransactions((list) =>
        list.map((t) =>
          t.id === id && t.status === 'Pending' ? { ...t, paymentMethod, paymentChannel, updatedAt: now() } : t,
        ),
      )
    },
    [setTransactions],
  )

  /** Resolves a Pending transaction to Success or Failed. Success unlocks the games in the Library. */
  const resolveTransaction = useCallback(
    (id, status) => {
      const txn = transactions.find((t) => t.id === id)
      if (!txn || txn.status !== 'Pending') return { ok: false, error: 'Transaksi tidak dapat diproses.' }
      if (currentUser?.id !== txn.userId) return { ok: false, error: 'Transaksi bukan milik akun ini.' }
      if (status === 'Success') {
        const owned = ownershipByUser.get(txn.userId) ?? EMPTY_MAP
        if (txn.items.some((i) => owned.has(i.gameId))) {
          return { ok: false, error: 'Salah satu game sudah kamu miliki dari transaksi lain.' }
        }
      }
      const ts = now()
      const updated = { ...txn, status, updatedAt: ts, ...(status === 'Success' ? { paidAt: ts } : {}) }
      setTransactions((list) => list.map((t) => (t.id === id ? updated : t)))
      if (status === 'Success') {
        const purchased = new Set(txn.items.map((i) => i.gameId))
        setCarts((c) => ({ ...c, [txn.userId]: (c[txn.userId] ?? []).filter((gid) => !purchased.has(gid)) }))
      }
      return { ok: true, transaction: updated }
    },
    [transactions, currentUser, ownershipByUser, setTransactions, setCarts],
  )

  /* ---------- Reviews ---------- */
  const getVisibleReviews = useCallback(
    (gameId) =>
      reviews.filter((r) => r.gameId === gameId && !r.hidden).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [reviews],
  )

  const getUserReview = useCallback(
    (gameId, userId) => reviews.find((r) => r.gameId === gameId && r.userId === userId) ?? null,
    [reviews],
  )

  const addReview = useCallback(
    (gameId, { rating, comment }) => {
      if (!currentUser || currentUser.role !== 'Customer') return { ok: false, error: 'Masuk sebagai customer untuk memberi ulasan.' }
      if (!ownedMap.has(gameId)) return { ok: false, error: 'Kamu harus memiliki game ini untuk memberi ulasan.' } // BR-07
      if (reviews.some((r) => r.gameId === gameId && r.userId === currentUser.id))
        return { ok: false, error: 'Kamu sudah memiliki ulasan aktif untuk game ini.' } // BR-09
      const ratingError = validateRating(rating) // BR-08
      if (ratingError) return { ok: false, error: ratingError }
      const ts = now()
      const review = {
        id: `r-${Date.now().toString(36)}`,
        gameId,
        userId: currentUser.id,
        rating: Number(rating),
        comment: comment.trim(),
        hidden: false,
        createdAt: ts,
        updatedAt: ts,
      }
      setReviews((list) => [review, ...list])
      return { ok: true, review }
    },
    [currentUser, ownedMap, reviews, setReviews],
  )

  const updateReview = useCallback(
    (reviewId, { rating, comment }) => {
      const target = reviews.find((r) => r.id === reviewId)
      if (!target || target.userId !== currentUser?.id) return { ok: false, error: 'Ulasan tidak ditemukan.' }
      const ratingError = validateRating(rating)
      if (ratingError) return { ok: false, error: ratingError }
      setReviews((list) =>
        list.map((r) => (r.id === reviewId ? { ...r, rating: Number(rating), comment: comment.trim(), updatedAt: now() } : r)),
      )
      return { ok: true }
    },
    [reviews, currentUser, setReviews],
  )

  const deleteReview = useCallback(
    (reviewId) => {
      const target = reviews.find((r) => r.id === reviewId)
      if (!target || target.userId !== currentUser?.id) return { ok: false }
      setReviews((list) => list.filter((r) => r.id !== reviewId))
      return { ok: true }
    },
    [reviews, currentUser, setReviews],
  )

  /** FR-21 */
  const setReviewHidden = useCallback(
    (reviewId, hidden) => {
      if (!isAdmin) return { ok: false }
      setReviews((list) => list.map((r) => (r.id === reviewId ? { ...r, hidden } : r)))
      return { ok: true }
    },
    [isAdmin, setReviews],
  )

  /* ---------- Admin: games (FR-17, BR-11) ---------- */
  const addGame = useCallback(
    (data) => {
      if (!isAdmin) return { ok: false }
      const base = slugify(data.title) || 'game'
      let id = base
      let n = 2
      while (gameMap.has(id)) id = `${base}-${n++}`
      const game = normalizeGame({
        featured: false,
        sales: 0,
        publisher: data.developer,
        ageRating: '13+',
        languages: ['Indonesia', 'English'],
        features: [],
        tagline: '',
        releaseDate: new Date().toISOString().slice(0, 10),
        coverPosition: '50% 50%',
        ...data,
        id,
        createdAt: now(),
      })
      setGames((list) => [game, ...list])
      return { ok: true, game }
    },
    [isAdmin, gameMap, setGames],
  )

  const updateGame = useCallback(
    (id, data) => {
      if (!isAdmin) return { ok: false }
      setGames((list) => list.map((g) => (g.id === id ? normalizeGame({ ...g, ...data, id }) : g)))
      return { ok: true }
    },
    [isAdmin, setGames],
  )

  const toggleGameStatus = useCallback(
    (id) => {
      if (!isAdmin) return { ok: false }
      setGames((list) =>
        list.map((g) => (g.id === id ? { ...g, status: g.status === 'Published' ? 'Draft' : 'Published' } : g)),
      )
      return { ok: true }
    },
    [isAdmin, setGames],
  )

  const deleteGame = useCallback(
    (id) => {
      if (!isAdmin) return { ok: false }
      setGames((list) => list.filter((g) => g.id !== id))
      setReviews((list) => list.filter((r) => r.gameId !== id))
      setCarts((c) => Object.fromEntries(Object.entries(c).map(([uid, ids]) => [uid, ids.filter((x) => x !== id)])))
      return { ok: true }
    },
    [isAdmin, setGames, setReviews, setCarts],
  )

  /* ---------- Admin: categories (FR-18, BR-11) ---------- */
  const addCategory = useCallback(
    ({ name, description }) => {
      if (!isAdmin) return { ok: false }
      const category = {
        id: `cat-${slugify(name) || 'kategori'}-${Date.now().toString(36).slice(-4)}`,
        name: name.trim(),
        description: description?.trim() ?? '',
      }
      setCategories((list) => [...list, category])
      return { ok: true, category }
    },
    [isAdmin, setCategories],
  )

  const updateCategory = useCallback(
    (id, { name, description }) => {
      if (!isAdmin) return { ok: false }
      setCategories((list) =>
        list.map((c) => (c.id === id ? { ...c, name: name.trim(), description: description?.trim() ?? '' } : c)),
      )
      return { ok: true }
    },
    [isAdmin, setCategories],
  )

  const deleteCategory = useCallback(
    (id) => {
      if (!isAdmin) return { ok: false }
      setCategories((list) => list.filter((c) => c.id !== id))
      setGames((list) => list.map((g) => (g.genres.includes(id) ? { ...g, genres: g.genres.filter((x) => x !== id) } : g)))
      return { ok: true }
    },
    [isAdmin, setCategories, setGames],
  )

  const value = useMemo(
    () => ({
      games,
      publishedGames,
      categories,
      transactions,
      reviews,
      getGame,
      getGenreNames,
      getRating,
      isOwned,
      getOwnedGameIds,
      library,
      cartItems,
      cartTotal,
      cartCount: cartItems.length,
      isInCart,
      addToCart,
      removeFromCart,
      userTransactions,
      getTransaction,
      createTransaction,
      updatePendingPayment,
      resolveTransaction,
      getVisibleReviews,
      getUserReview,
      addReview,
      updateReview,
      deleteReview,
      setReviewHidden,
      addGame,
      updateGame,
      toggleGameStatus,
      deleteGame,
      addCategory,
      updateCategory,
      deleteCategory,
    }),
    [
      games,
      publishedGames,
      categories,
      transactions,
      reviews,
      getGame,
      getGenreNames,
      getRating,
      isOwned,
      getOwnedGameIds,
      library,
      cartItems,
      cartTotal,
      isInCart,
      addToCart,
      removeFromCart,
      userTransactions,
      getTransaction,
      createTransaction,
      updatePendingPayment,
      resolveTransaction,
      getVisibleReviews,
      getUserReview,
      addReview,
      updateReview,
      deleteReview,
      setReviewHidden,
      addGame,
      updateGame,
      toggleGameStatus,
      deleteGame,
      addCategory,
      updateCategory,
      deleteCategory,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
