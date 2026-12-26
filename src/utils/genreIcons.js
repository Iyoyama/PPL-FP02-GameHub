import { Car, Castle, Compass, Gem, Ghost, Puzzle, Sprout, Swords, Tags, Trophy, WandSparkles } from 'lucide-react'

const ICONS = {
  action: Swords,
  rpg: WandSparkles,
  adventure: Compass,
  racing: Car,
  simulation: Sprout,
  strategy: Castle,
  horror: Ghost,
  puzzle: Puzzle,
  sports: Trophy,
  indie: Gem,
}

export default function getGenreIcon(category) {
  const key = String(category?.name ?? '').toLowerCase()
  return ICONS[key] ?? Tags
}
