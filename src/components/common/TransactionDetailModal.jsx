import { CalendarDays, CreditCard, Hash } from 'lucide-react'
import ModalDialog from './ModalDialog'
import StatusBadge from './StatusBadge'
import Avatar from './Avatar'
import formatCurrency, { formatDateTime } from '../../utils/formatCurrency'

/** Transaction receipt modal shared by the customer history and admin management pages. */
export default function TransactionDetailModal({ transaction, buyer, open, onClose, footer }) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      size="md"
      title="Detail transaksi"
      description={transaction ? `ID ${transaction.id}` : undefined}
      footer={footer}
    >
      {transaction && (
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between rounded-2xl bg-white/[0.035] p-4 ring-1 ring-white/[0.07] ring-inset">
            <div>
              <p className="text-[12px] text-white/45">Total pembayaran</p>
              <p className="mt-0.5 text-[24px] font-bold tracking-[-0.02em] text-white">{formatCurrency(transaction.total)}</p>
            </div>
            <StatusBadge status={transaction.status} size="md" />
          </div>

          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Info icon={Hash} label="ID transaksi" value={transaction.id} />
            <Info icon={CalendarDays} label="Tanggal" value={formatDateTime(transaction.createdAt)} />
            <Info icon={CreditCard} label="Metode pembayaran" value={`${transaction.paymentMethod}${transaction.paymentChannel ? ` · ${transaction.paymentChannel}` : ''}`} />
            <Info icon={CalendarDays} label="Terakhir diperbarui" value={formatDateTime(transaction.paidAt || transaction.updatedAt)} />
          </dl>

          {buyer && (
            <div>
              <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-white/40 uppercase">Pembeli</p>
              <div className="flex items-center gap-3 rounded-2xl bg-white/[0.035] p-3 ring-1 ring-white/[0.07] ring-inset">
                <Avatar value={buyer.avatar} name={buyer.username} size={40} />
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-white">{buyer.username}</p>
                  <p className="truncate text-[12.5px] text-white/45">{buyer.email}</p>
                </div>
                <StatusBadge status={buyer.status} size="xs" className="ml-auto" />
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-white/40 uppercase">
              Game dibeli ({transaction.items.length})
            </p>
            <ul className="divide-y divide-white/[0.06] rounded-2xl bg-white/[0.025] ring-1 ring-white/[0.07] ring-inset">
              {transaction.items.map((item) => (
                <li key={item.gameId} className="flex items-center gap-3 p-3">
                  <img src={item.cover} alt="" className="h-11 w-[72px] shrink-0 rounded-lg object-cover ring-1 ring-white/10" />
                  <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-white">{item.title}</span>
                  <span className="text-[13.5px] font-semibold text-white/85">{formatCurrency(item.price)}</span>
                </li>
              ))}
            </ul>
          </div>

          {transaction.status === 'Failed' && (
            <p className="rounded-xl bg-[#EF4444]/10 px-3.5 py-3 text-[12.5px] text-[#FCA5A5] ring-1 ring-[#EF4444]/25 ring-inset">
              Pembayaran gagal — game pada transaksi ini tidak ditambahkan ke Game Library.
            </p>
          )}
          {transaction.status === 'Pending' && (
            <p className="rounded-xl bg-[#F59E0B]/10 px-3.5 py-3 text-[12.5px] text-[#FCD34D] ring-1 ring-[#F59E0B]/25 ring-inset">
              Menunggu pembayaran — game akan masuk ke Library setelah pembayaran berhasil.
            </p>
          )}
        </div>
      )}
    </ModalDialog>
  )
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-white/[0.025] p-3 ring-1 ring-white/[0.06] ring-inset">
      <Icon className="mt-0.5 size-4 shrink-0 text-white/40" />
      <div className="min-w-0">
        <dt className="text-[11.5px] text-white/45">{label}</dt>
        <dd className="mt-0.5 truncate text-[13.5px] font-medium text-white">{value}</dd>
      </div>
    </div>
  )
}
