export function resolveBookmarkMatch(link, query = '', sublink = '') {
  const term = String(query || '').trim().toLowerCase()
  const subFilter = String(sublink || '').trim()
  const subs = Array.isArray(link?.sub_links) ? link.sub_links : []
  const matchText = value => Boolean(value && value.toLowerCase().includes(term))

  if (subFilter) {
    const candidates = subs.filter(sub => sub?.sub_title?.trim() === subFilter)
    if (!candidates.length) {
      return { matched: false, matchedSublinks: [], targetSublink: null, targetUrl: '', ambiguousSublinks: false }
    }
    const activeSub = candidates.find(sub => sub?.sub_url?.trim()) || candidates[0]
    const matched = !term
      || matchText(link?.title)
      || matchText(link?.url)
      || Boolean(link?.tags?.some(matchText))
      || matchText(activeSub.sub_title)
      || matchText(activeSub.sub_url)
    return {
      matched,
      matchedSublinks: matched ? [activeSub] : [],
      targetSublink: matched ? activeSub : null,
      targetUrl: matched ? (activeSub.sub_url?.trim() || '') : '',
      ambiguousSublinks: false,
    }
  }

  const commonHit = !term
    || matchText(link?.title)
    || matchText(link?.url)
    || Boolean(link?.tags?.some(matchText))
  const subHits = term
    ? subs.filter(sub => matchText(sub?.sub_title) || matchText(sub?.sub_url))
    : []

  if (!commonHit && !subHits.length) {
    return { matched: false, matchedSublinks: [], targetSublink: null, targetUrl: '', ambiguousSublinks: false }
  }
  if (!commonHit && subHits.length === 1) {
    return {
      matched: true,
      matchedSublinks: subHits,
      targetSublink: subHits[0],
      targetUrl: subHits[0]?.sub_url?.trim() || '',
      ambiguousSublinks: false,
    }
  }
  if (!commonHit && subHits.length > 1) {
    return {
      matched: true,
      matchedSublinks: subHits,
      targetSublink: null,
      targetUrl: link?.url?.trim() || '',
      ambiguousSublinks: true,
    }
  }
  return {
    matched: true,
    matchedSublinks: subHits,
    targetSublink: null,
    targetUrl: link?.url?.trim() || '',
    ambiguousSublinks: false,
  }
}

export function matchesBookmark(link, query, sublink) {
  return resolveBookmarkMatch(link, query, sublink).matched
}

export function sublinkOptions(collections) {
  const counts = new Map()
  for (const collection of collections || []) {
    for (const link of collection.links || []) {
      const seenTitles = new Set()
      for (const sub of link.sub_links || []) {
        const title = sub?.sub_title?.trim()
        if (title && !seenTitles.has(title)) {
          seenTitles.add(title)
          counts.set(title, (counts.get(title) || 0) + 1)
        }
      }
    }
  }
  return Array.from(counts, ([title, count]) => ({ title, count }))
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))
}

export function partitionSublinkOptions(options, maxVisible = 4) {
  const list = Array.isArray(options) ? options : []
  const limit = Number.isInteger(maxVisible) && maxVisible >= 0 ? maxVisible : 4
  return {
    visible: list.slice(0, limit),
    overflow: list.slice(limit),
  }
}
