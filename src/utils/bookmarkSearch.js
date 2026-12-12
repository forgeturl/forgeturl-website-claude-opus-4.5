export function matchesBookmark(link, query, sublink) {
  if (sublink && !link.sub_links?.some(sub => sub.sub_title?.trim() === sublink)) return false
  if (!query) return true
  const term = query.toLowerCase()
  const matches = value => value?.toLowerCase().includes(term)
  return matches(link.title) || matches(link.url) || link.tags?.some(matches)
    || link.sub_links?.some(sub => matches(sub.sub_title) || matches(sub.sub_url)) || false
}

export function sublinkOptions(collections) {
  const counts = new Map()
  for (const collection of collections) {
    for (const link of collection.links || []) {
      for (const sub of link.sub_links || []) {
        const title = sub.sub_title?.trim()
        if (title) counts.set(title, (counts.get(title) || 0) + 1)
      }
    }
  }
  return Array.from(counts, ([title, count]) => ({ title, count }))
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))
}
