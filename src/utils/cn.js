import { extendTailwindMerge } from 'tailwind-merge'

// Teach tailwind-merge about the project's custom glass utilities so they are kept intact.
const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      glass: ['glass', 'glass-strong'],
    },
  },
})

/** Joins truthy class names; later Tailwind classes override conflicting earlier ones. */
export default function cn(...parts) {
  return merge(parts.flat().filter(Boolean).join(' '))
}
