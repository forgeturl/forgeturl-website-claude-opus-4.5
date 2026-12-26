import { nextTick, onUnmounted, unref, watch } from 'vue'

export function useMasonryGrid(gridRef, watchSources = [], options = {}) {
  let resizeObserver = null
  let mutationObserver = null
  let rafId = null
  let observedEl = null
  const observedChildren = new Set()

  const isPaused = () => {
    const p = options?.paused
    return typeof p === 'function' ? Boolean(p()) : Boolean(unref(p))
  }

  const resolveEl = () => {
    const value = gridRef.value
    if (!value) return null
    return value.$el instanceof HTMLElement ? value.$el : (value instanceof HTMLElement ? value : null)
  }

  const clearSpans = (container) => {
    if (!container) return
    for (const child of container.children) {
      if (child.classList?.contains('collection')) {
        child.style.gridRowEnd = ''
      }
    }
  }

  const layout = () => {
    if (isPaused()) return
    const container = resolveEl()
    if (!container) return
    const style = getComputedStyle(container)
    const template = style.gridTemplateColumns.trim()
    const colCount = template && template !== 'none' ? template.split(/\s+/).length : 1

    if (colCount <= 1) {
      clearSpans(container)
      return
    }

    for (const child of container.children) {
      if (!child.classList?.contains('collection')) continue
      if (child.style.display === 'none' || child.offsetHeight === 0) {
        child.style.gridRowEnd = ''
        continue
      }
      const marginBottom = parseFloat(getComputedStyle(child).marginBottom) || 0
      const span = Math.ceil(child.offsetHeight + marginBottom)
      const next = `span ${span}`
      if (child.style.gridRowEnd !== next) {
        child.style.gridRowEnd = next
      }
    }
  }

  const scheduleLayout = () => {
    if (typeof window === 'undefined' || isPaused()) return
    if (rafId !== null) cancelAnimationFrame(rafId)
    rafId = requestAnimationFrame(() => {
      rafId = null
      layout()
    })
  }

  const syncChildObservers = (container) => {
    if (!resizeObserver || !container) return
    const current = new Set()
    for (const child of container.children) {
      if (!child.classList?.contains('collection')) continue
      current.add(child)
      if (!observedChildren.has(child)) {
        resizeObserver.observe(child)
        observedChildren.add(child)
      }
    }
    for (const child of Array.from(observedChildren)) {
      if (!current.has(child)) {
        resizeObserver.unobserve(child)
        observedChildren.delete(child)
      }
    }
  }

  const disconnect = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    mutationObserver?.disconnect()
    mutationObserver = null
    resizeObserver?.disconnect()
    resizeObserver = null
    observedChildren.clear()
    observedEl = null
  }

  const connect = (container) => {
    if (observedEl === container) {
      syncChildObservers(container)
      scheduleLayout()
      return
    }
    disconnect()
    if (!container || typeof window === 'undefined') return
    observedEl = container

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleLayout)
      resizeObserver.observe(container)
      syncChildObservers(container)
    }

    if (typeof MutationObserver !== 'undefined') {
      mutationObserver = new MutationObserver(() => {
        syncChildObservers(container)
        scheduleLayout()
      })
      mutationObserver.observe(container, { childList: true })
    }

    scheduleLayout()
  }

  watch(
    () => resolveEl(),
    (el) => {
      connect(el)
    },
    { immediate: true, flush: 'post' }
  )

  if (options?.paused !== undefined) {
    watch(
      isPaused,
      (paused) => {
        if (!paused) {
          nextTick(() => {
            const el = resolveEl()
            if (el) {
              syncChildObservers(el)
              scheduleLayout()
            }
          })
        }
      },
      { flush: 'post' }
    )
  }

  if (Array.isArray(watchSources) && watchSources.length) {
    watch(
      watchSources,
      () => {
        nextTick(() => {
          const el = resolveEl()
          if (el) {
            syncChildObservers(el)
            scheduleLayout()
          }
        })
      },
      { flush: 'post' }
    )
  }

  onUnmounted(disconnect)

  return { scheduleLayout }
}
