export const BATCH_COLOR_CLASSES: Record<string, { bg: string; text: string }> = {
  'brand-blue': { bg: 'bg-brand-bg-blue', text: 'text-brand-blue' },
  'brand-teal': { bg: 'bg-brand-bg-teal', text: 'text-brand-teal' },
}

const DEFAULT_BATCH_COLOR = { bg: 'bg-slate-100', text: 'text-slate-500' }

export function batchColorClasses(color: string | undefined): { bg: string; text: string } {
  return (color && BATCH_COLOR_CLASSES[color]) || DEFAULT_BATCH_COLOR
}

export const ACTIVITY_DOT_CLASSES: Record<string, string> = {
  submission: 'bg-brand-blue',
  task: 'bg-brand-blue',
  attendance: 'bg-amber-400',
  daily: 'bg-brand-green-light',
}

export function activityDotClass(type: string): string {
  return ACTIVITY_DOT_CLASSES[type] ?? 'bg-slate-300'
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const diffMin = Math.round(diffMs / 60000)
  if (diffMin < 1) return 'just now'
  if (diffMin < 60) return `${diffMin} min ago`
  const diffHr = Math.round(diffMin / 60)
  if (diffHr < 24) return `${diffHr} hr${diffHr === 1 ? '' : 's'} ago`
  const diffDay = Math.round(diffHr / 24)
  if (diffDay === 1) return 'Yesterday'
  return `${diffDay} days ago`
}
