import { games } from './games'

const at = (daysAgo, hour = 14, minute = 20) => {
  const d = new Date(Date.now() - daysAgo * 86_400_000)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

const item = (gameId) => {
  const g = games.find((x) => x.id === gameId)
  return { gameId: g.id, title: g.title, price: g.price, cover: g.cover }
}

function trx(id, userId, gameIds, paymentMethod, paymentChannel, status, daysAgo, hour, minute) {
  const items = gameIds.map(item)
  const createdAt = at(daysAgo, hour, minute)
  return {
    id,
    userId,
    items,
    total: items.reduce((sum, i) => sum + i.price, 0), // BR-06
    paymentMethod,
    paymentChannel,
    status,
    createdAt,
    updatedAt: createdAt,
  }
}

export const PAYMENT_METHODS = [
  {
    id: 'Virtual Account',
    label: 'Virtual Account',
    description: 'Bayar lewat ATM, m-banking, atau internet banking.',
    channels: ['BCA', 'Mandiri', 'BNI', 'BRI'],
  },
  {
    id: 'E-Wallet',
    label: 'E-Wallet',
    description: 'Konfirmasi langsung dari aplikasi dompet digital.',
    channels: ['GoPay', 'OVO', 'DANA', 'ShopeePay'],
  },
  {
    id: 'Bank Transfer',
    label: 'Bank Transfer',
    description: 'Transfer manual ke rekening GameHub.',
    channels: ['BCA', 'Mandiri', 'BRI'],
  },
]

export const TRANSACTION_STATUSES = ['Pending', 'Success', 'Failed'] // BR-05

export const transactions = [
  trx('TRX001', 'u-002', ['fc-25', 'call-of-duty-modern-warfare-4'], 'E-Wallet', 'OVO', 'Success', 168, 20, 12),
  trx('TRX002', 'u-003', ['stardew-valley'], 'Virtual Account', 'BCA', 'Success', 160, 9, 41),
  trx('TRX003', 'u-004', ['ac-bf-resynced'], 'Bank Transfer', 'Mandiri', 'Success', 150, 13, 5),
  trx('TRX004', 'u-006', ['fc-25', 'call-of-duty-modern-warfare-4'], 'Virtual Account', 'BNI', 'Success', 139, 21, 30),
  trx('TRX005', 'u-007', ['stardew-valley'], 'E-Wallet', 'DANA', 'Success', 128, 19, 2),
  trx('TRX006', 'u-002', ['forza-horizon-6'], 'Virtual Account', 'BCA', 'Failed', 118, 22, 47),
  trx('TRX007', 'u-003', ['control-resonant'], 'E-Wallet', 'GoPay', 'Success', 110, 16, 18),
  trx('TRX008', 'u-001', ['stardew-valley'], 'E-Wallet', 'GoPay', 'Success', 96, 10, 33),
  trx('TRX009', 'u-005', ['hollow-depths'], 'Bank Transfer', 'BRI', 'Success', 88, 23, 10),
  trx('TRX010', 'u-004', ['forza-horizon-6'], 'E-Wallet', 'OVO', 'Success', 75, 18, 56),
  trx('TRX011', 'u-006', ['control-resonant'], 'Virtual Account', 'Mandiri', 'Success', 64, 12, 24),
  trx('TRX012', 'u-007', ['hollow-depths'], 'Virtual Account', 'BCA', 'Failed', 55, 1, 15),
  trx('TRX013', 'u-002', ['forza-horizon-6'], 'E-Wallet', 'GoPay', 'Success', 47, 20, 40),
  trx('TRX014', 'u-001', ['call-of-duty-modern-warfare-4'], 'Virtual Account', 'BCA', 'Success', 38, 19, 8),
  trx('TRX015', 'u-003', ['fc-25'], 'E-Wallet', 'DANA', 'Success', 30, 15, 51),
  trx('TRX017', 'u-001', ['fc-25'], 'Bank Transfer', 'BRI', 'Failed', 12, 21, 19),
  trx('TRX018', 'u-007', ['control-resonant', 'ac-bf-resynced'], 'E-Wallet', 'OVO', 'Success', 8, 17, 44),
  trx('TRX019', 'u-004', ['hollow-depths'], 'Virtual Account', 'BNI', 'Pending', 5, 22, 2),
  trx('TRX020', 'u-001', ['forza-horizon-6'], 'Virtual Account', 'Mandiri', 'Pending', 2, 20, 27),
]

export default transactions
