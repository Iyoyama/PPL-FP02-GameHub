import GlassPanel from '../common/GlassPanel'

const TONES = {
  terracotta: { glow: '#C85A32', icon: 'bg-[#C85A32]/15 text-[#F2A07D] ring-[#C85A32]/30' },
  emerald: { glow: '#10B981', icon: 'bg-[#10B981]/14 text-[#6EE7B7] ring-[#10B981]/30' },
  blue: { glow: '#3B82F6', icon: 'bg-[#3B82F6]/14 text-[#93C5FD] ring-[#3B82F6]/30' },
  amber: { glow: '#F59E0B', icon: 'bg-[#F59E0B]/14 text-[#FCD34D] ring-[#F59E0B]/30' },
  violet: { glow: '#8B5CF6', icon: 'bg-[#8B5CF6]/14 text-[#C4B5FD] ring-[#8B5CF6]/30' },
}

export default function StatCard({ icon: Icon, label, value, hint, tone = 'terracotta' }) {
  const t = TONES[tone] ?? TONES.terracotta
  return (
    <GlassPanel className="overflow-hidden p-5">
      <div aria-hidden className="absolute -top-10 -right-10 size-32 rounded-full opacity-25 blur-2xl" style={{ background: t.glow }} />
      <div className="relative flex items-start justify-between gap-3">
        <p className="text-[12.5px] font-medium text-white/55">{label}</p>
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl ring-1 ring-inset ${t.icon}`}>
          <Icon className="size-[18px]" />
        </span>
      </div>
      <p className="relative mt-3 text-[30px] leading-none font-bold tracking-[-0.03em] text-white tabular-nums">{value}</p>
      {hint && <p className="relative mt-2.5 text-[12px] text-white/45">{hint}</p>}
    </GlassPanel>
  )
}
