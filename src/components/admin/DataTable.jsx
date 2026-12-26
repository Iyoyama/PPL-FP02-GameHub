import { useState } from 'react'
import GlassPanel from '../common/GlassPanel'
import Pagination from '../common/Pagination'
import cn from '../../utils/cn'

/** Paginated table inside a horizontally scrollable wrapper (no page-level overflow on mobile). */
export default function DataTable({ columns, data, rowKey = 'id', pageSize = 8, emptyState, minWidth = 760, rowClassName }) {
  const [page, setPage] = useState(1)
  const pageCount = Math.max(1, Math.ceil(data.length / pageSize))
  const current = Math.min(page, pageCount)
  const rows = data.slice((current - 1) * pageSize, current * pageSize)

  return (
    <GlassPanel className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left" style={{ minWidth }}>
          <thead>
            <tr className="border-b border-white/[0.07] bg-white/[0.02]">
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  className={cn(
                    'px-4 py-3.5 text-[11px] font-semibold tracking-[0.14em] whitespace-nowrap text-white/40 uppercase first:pl-5 last:pr-5',
                    c.align === 'right' && 'text-right',
                    c.headerClassName,
                  )}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row[rowKey]}
                className={cn('border-b border-white/[0.05] transition-colors last:border-0 hover:bg-white/[0.025]', rowClassName?.(row))}
              >
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={cn('px-4 py-3.5 align-middle text-[13.5px] text-white/80 first:pl-5 last:pr-5', c.align === 'right' && 'text-right', c.className)}
                  >
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length === 0 && emptyState}
      {pageCount > 1 && (
        <div className="border-t border-white/[0.07] px-5 py-3.5">
          <Pagination page={current} pageCount={pageCount} onChange={setPage} total={data.length} pageSize={pageSize} />
        </div>
      )}
    </GlassPanel>
  )
}
