import { createContext, useCallback, useContext, useMemo } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'
import seedUsers from '../data/users'

export const AuthContext = createContext(null)

const AVATAR_PRESETS = ['aurora', 'ember', 'ocean', 'orchid', 'forest', 'sunset', 'slate']

export default function AuthProvider({ children }) {
  const [users, setUsers] = useLocalStorage('users', seedUsers)
  const [sessionUserId, setSessionUserId] = useLocalStorage('session', null)

  // A suspended account loses its session immediately.
  const currentUser = useMemo(
    () => users.find((u) => u.id === sessionUserId && u.status === 'Active') ?? null,
    [users, sessionUserId],
  )

  const login = useCallback(
    (identifier, password) => {
      const key = String(identifier || '')
        .trim()
        .toLowerCase()
      const user = users.find((u) => u.email.toLowerCase() === key || u.username.toLowerCase() === key)
      if (!user || user.password !== password) {
        return { ok: false, error: 'Email/username atau password salah. Periksa kembali data Anda.' }
      }
      if (user.status === 'Suspended') {
        return { ok: false, error: 'Akun ini sedang ditangguhkan. Hubungi administrator GameHub.' }
      }
      setSessionUserId(user.id)
      return { ok: true, user }
    },
    [users, setSessionUserId],
  )

  const register = useCallback(
    ({ username, email, password }) => {
      const normalizedEmail = email.trim().toLowerCase()
      // BR-01: unique email
      if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return { ok: false, error: 'Email sudah terdaftar.' }
      }
      const user = {
        id: `u-${Date.now().toString(36)}`,
        username: username.trim(),
        email: normalizedEmail,
        password,
        role: 'Customer',
        status: 'Active',
        avatar: `preset:${AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)]}`,
        joinedAt: new Date().toISOString(),
      }
      setUsers((list) => [...list, user])
      setSessionUserId(user.id)
      return { ok: true, user }
    },
    [users, setUsers, setSessionUserId],
  )

  const logout = useCallback(() => setSessionUserId(null), [setSessionUserId])

  const updateProfile = useCallback(
    ({ username, avatar }) => {
      if (!currentUser) return { ok: false }
      setUsers((list) =>
        list.map((u) => (u.id === currentUser.id ? { ...u, username: username.trim(), avatar } : u)),
      )
      return { ok: true }
    },
    [currentUser, setUsers],
  )

  /** FR-19: simulated account status toggle (admin only, cannot target self). */
  const setUserStatus = useCallback(
    (userId, status) => {
      if (currentUser?.role !== 'Administrator' || userId === currentUser.id) return { ok: false }
      setUsers((list) => list.map((u) => (u.id === userId ? { ...u, status } : u)))
      return { ok: true }
    },
    [currentUser, setUsers],
  )

  const getUser = useCallback((id) => users.find((u) => u.id === id) ?? null, [users])

  const value = useMemo(
    () => ({
      users,
      currentUser,
      isAuthenticated: Boolean(currentUser),
      isAdmin: currentUser?.role === 'Administrator',
      isCustomer: currentUser?.role === 'Customer',
      login,
      register,
      logout,
      updateProfile,
      setUserStatus,
      getUser,
    }),
    [users, currentUser, login, register, logout, updateProfile, setUserStatus, getUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
