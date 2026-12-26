import { useMemo, useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import GlassPanel from '../common/GlassPanel'
import SegmentedControl from '../common/SegmentedControl'
import formatCurrency, { formatCompactCurrency } from '../../utils/formatCurrency'

const monthFmt = new Intl.DateTimeFormat('id-ID', { month: 'short' })

function buildSeries(transactions, months = 6) {
  const now = new Date()
  const buckets = []
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: monthFmt.format(d),
      revenue: 0,
      Success: 0,
      Pending: 0,
      Failed: 0,
    })
  }
  const map = new Map(buckets.map((b) => [b.key, b]))
  for (const t of transactions) {
    const d = new Date(t.createdAt)
    const bucket = map.get(`${d.getFullYear()}-${d.getMonth()}`)
    if (!bucket) continue
    bucket[t.status] += 1
    if (t.status === 'Success') bucket.revenue += t.total
  }
  return buckets
}

function ChartTooltip({ active, payload, label, metric }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-white/10 bg-[#0D1119]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-xl">
      <p className="text-[11.5px] font-semibold tracking-[0.12em] text-white/45 uppercase">{label}</p>
      {metric === 'revenue' ? (
        <p className="mt-1 text-[14px] font-semibold text-white">{formatCurrency(payload[0].value)}</p>
      ) : (
        <div className="mt-1.5 flex flex-col gap-1">
          {payload.map((p) => (
            <p key={p.dataKey} className="flex items-center gap-2 text-[12.5px] text-white/80">
              <span className="size-2 rounded-full" style={{ background: p.color }} />
              {p.dataKey}: <span className="font-semibold text-white">{p.value}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  )
}

export default function SalesChart({ transactions }) {
  const [metric, setMetric] = useState('revenue')
  const data = useMemo(() => buildSeries(transactions), [transactions])
  const totalRevenue = data.reduce((s, d) => s + d.revenue, 0)
  const totalOrders = data.reduce((s, d) => s + d.Success + d.Pending + d.Failed, 0)

  const axis = { stroke: 'rgba(255,255,255,0.35)', fontSize: 12, tickLine: false, axisLine: false }

  return (
    <GlassPanel className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium text-white/55">Ringkasan penjualan · 6 bulan terakhir</p>
          <p className="mt-1.5 text-[26px] font-bold tracking-[-0.025em] text-white">
            {metric === 'revenue' ? formatCurrency(totalRevenue) : `${totalOrders} transaksi`}
          </p>
        </div>
        <SegmentedControl
          label="Metrik grafik"
          value={metric}
          onChange={setMetric}
          options={[
            { value: 'revenue', label: 'Pendapatan' },
            { value: 'orders', label: 'Transaksi' },
          ]}
        />
      </div>

      <div className="mt-6 h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          {metric === 'revenue' ? (
            <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C85A32" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="#C85A32" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="label" {...axis} dy={8} />
              <YAxis {...axis} width={72} tickFormatter={formatCompactCurrency} />
              <Tooltip content={<ChartTooltip metric="revenue" />} cursor={{ stroke: 'rgba(255,255,255,0.15)' }} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#E58A63"
                strokeWidth={2.5}
                fill="url(#revenueFill)"
                dot={{ r: 3.5, fill: '#0B0E14', stroke: '#E58A63', strokeWidth: 2 }}
                activeDot={{ r: 5, fill: '#E58A63', stroke: '#0B0E14', strokeWidth: 2 }}
              />
            </AreaChart>
          ) : (
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="32%">
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="label" {...axis} dy={8} />
              <YAxis {...axis} width={40} allowDecimals={false} />
              <Tooltip content={<ChartTooltip metric="orders" />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Bar dataKey="Success" stackId="a" fill="#10B981" />
              <Bar dataKey="Pending" stackId="a" fill="#F59E0B" />
              <Bar dataKey="Failed" stackId="a" fill="#EF4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </GlassPanel>
  )
}
