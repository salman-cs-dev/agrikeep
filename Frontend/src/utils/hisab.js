export function getDaysAgo(dateString) {
  const diffMs = Date.now() - new Date(dateString).getTime()
  return Math.max(0, Math.round(diffMs / 86400000))
}
