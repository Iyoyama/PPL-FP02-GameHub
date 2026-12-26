/** Overlapping cover thumbnails + first title, used in transaction lists. */
export default function GameStack({ items }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex shrink-0 -space-x-3">
        {items.slice(0, 3).map((i) => (
          <img key={i.gameId} src={i.cover} alt="" className="h-9 w-14 rounded-lg object-cover ring-2 ring-[#0E121B]" />
        ))}
      </div>
      <span className="min-w-0 truncate text-[13.5px] font-medium text-white">
        {items[0]?.title}
        {items.length > 1 && <span className="text-white/45"> +{items.length - 1}</span>}
      </span>
    </div>
  )
}
