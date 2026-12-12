// Run against the built site. Sample actual animation timelines, independent of machine speed.
async (page) => {
  const assert = (ok, message) => { if (!ok) throw new Error(message) }
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('http://127.0.0.1:8787/zh/')
    await page.waitForSelector('.boards button')
    await page.waitForFunction(() => !!document.querySelector('#app[data-v-app]'))
    const result = await page.locator('.demo').evaluate(async panel => {
      const buttons = panel.querySelectorAll('.boards button')
      const marker = () => panel.querySelector('.board-marker').getBoundingClientRect().left
      const start = marker()
      const run = async (index, ms) => {
        buttons[index].click()
        await Promise.resolve()
        await Promise.resolve()
        const animations = panel.getAnimations({ subtree: true }).filter(a => !(a instanceof CSSTransition))
        for (const a of animations) { a.pause(); a.currentTime = ms }
        return animations
      }
      const animations = await run(1, 48)
      const middle = marker()
      const target = buttons[1].getBoundingClientRect().left
      const delays = animations.filter(a => a.effect.target.matches('.demo-column')).map(a => a.effect.getTiming().delay)
      const folders = animations.filter(a => a.effect.target.matches('.folder')).length
      const resize = animations.some(a => a.effect.target === panel)
      await run(2, 0)
      const restart = marker()
      await run(2, 100)
      const back = await run(0, 50)
      const heading = panel.querySelector('.demo-column').textContent
      const direction = back.find(a => a.effect.target.matches('.demo-column'))?.effect.getKeyframes()[0].transform
      for (const a of back) a.finish()
      return { start, middle, target, restart, delays, folders, resize, direction, heading, end: marker() }
    })
    assert(result.middle > result.start && result.middle < result.target, 'No marker tween at ' + width)
    assert(Math.abs(result.restart - result.middle) < 1, 'Interrupted marker jumped')
    assert(result.delays.join(',') === '0,45,90' && result.folders === 3 && result.resize, 'Missing motion sequence')
    assert(result.direction.includes('-') && result.heading.includes('Figma') && Math.abs(result.start - result.end) < 1, 'Wrong board after reversal')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.locator('.boards button').nth(1).focus()
    await page.keyboard.press('Enter')
    await page.waitForSelector('.demo-column a[aria-label="Gmail"]')
    const remaining = await page.locator('.demo').evaluate(panel => panel.getAnimations({ subtree: true }).filter(a => a.playState === 'running').map(a => [a.constructor.name, a.effect.target.className, a.transitionProperty]))
    assert(!remaining.length, 'Motion not disabled ' + JSON.stringify(remaining))
    assert(await page.locator('.demo .demo-grid').count() === 1, 'Old board still interactive')
  }
  return ['phone', 'desktop', 'marker continuity', 'stagger', 'reverse', 'reduced motion']
}
