import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { PUBLIC_PAGES } from '../../src/seo/site.js'

const guidePaths = ['import', 'search', 'share'].flatMap(topic => ['/guides/', '/zh/guides/'].map(base => base + topic + '-bookmarks'))
const output = new URL('../../dist/', import.meta.url)
const read = path => {
  const file = new URL(path, output)
  assert.ok(existsSync(file), `Missing generated asset: ${path}`)
  return readFileSync(file, 'utf8').replace(/\sdata-seo-managed(?:="")?/g, '')
}

test('both homepages contain indexable product content without running JavaScript', () => {
  for (const [path, lang, phrase, canonical] of [
    ['index.html', 'en', 'bookmark manager', 'https://forgeturl.com/'],
    ['zh/index.html', 'zh-CN', '书签管理', 'https://forgeturl.com/zh/']
  ]) {
    const html = read(path)
    assert.match(html, new RegExp(`<html lang="${lang}"`))
    assert.match(html, /<h1[\s>]/)
    assert.ok(html.includes(phrase))
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`))
    assert.match(html, /<meta name="description" content="[^"]{40,}"/)
    assert.match(html, /<meta name="robots" content="index, follow/)
    assert.ok(html.includes('hreflang="en" href="https://forgeturl.com/"'))
    assert.ok(html.includes('hreflang="zh-CN" href="https://forgeturl.com/zh/"'))
    assert.match(html, /<a[^>]+href="\/zh\/"/)
    assert.match(html, /<a[^>]+href="\/"/)
    assert.match(html, /<summary[\s>]/)
    const scripts = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    assert.ok(scripts.length)
    const data = JSON.parse(scripts[0][1])
    assert.ok(data['@graph'].some(item => item['@type'] === 'WebSite'))
    assert.ok(data['@graph'].some(item => item['@type'] === 'SoftwareApplication'))
    assert.ok(!scripts[0][1].includes('aggregateRating'))
    assert.match(html, /property="og:image"/)
    assert.match(html, /name="twitter:card"/)
  }
})

test('the homepage introduces public profiles with a local example and no development URLs', () => {
  for (const [file, link, title, feature] of [
    ['zh/index.html', '/zh/#profile', '一个链接，让朋友找到你', '个人主页'],
    ['index.html', '/#profile', 'One link to all your profiles', 'public profile']
  ]) {
    const html = read(file)
    assert.ok(html.includes(`href="${link}"`))
    assert.match(html, /<section [^>]*id="profile"/)
    assert.ok(html.includes(title))
    assert.ok(html.includes('src="/profile-example.svg"'))
    assert.doesNotMatch(html, /\/(node_modules|src)\/|href="\/@miko"/)
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1])
    const app = schema['@graph'].find(item => item['@type'] === 'SoftwareApplication')
    assert.ok(app.featureList.some(text => text.toLowerCase().includes(feature)))
    assert.ok(app.description.includes(feature))
  }
  assert.match(read('profile-example.svg'), /<svg /)
})

test('every public document renders the same localized navigation and sign-in action before JS', () => {
  for (const path of PUBLIC_PAGES) {
    const html = read(path.slice(1) + (path.endsWith('/') ? 'index.html' : '.html'))
    const header = html.match(/<header\b[^>]*class="public-header"[^>]*>([\s\S]*?)<\/header>/)?.[1]
    assert.ok(header, path)
    const home = path.startsWith('/zh/') ? '/zh/' : '/'
    const links = [...header.matchAll(/<a [^>]*href="(\/[^"]*)"/g)].map(match => match[1])
    assert.deepEqual(links, [home, home, home + '#guides', home + 'changelog'], path)
    assert.match(header, /<button [^>]*class="nav-login"[^>]*>(登录|Sign In)<\/button>/, path)
  }
})

test('legal and changelog pages have their own HTML, canonical and language', () => {
  for (const [path, heading] of [['privacy', 'Privacy Policy'], ['terms', 'Terms of Service'], ['changelog', 'Changelog']]) {
    const html = read(`${path}.html`)
    assert.ok(html.includes(heading))
    assert.match(html, /<h1[\s>]/)
    assert.match(html, /<html lang="en"/)
    assert.ok(html.includes(`<link rel="canonical" href="https://forgeturl.com/${path}">`))
    const chinese = read('zh/' + path + '.html')
    assert.ok(chinese.includes({ privacy: '我们收集的信息', terms: '用户内容', changelog: '更快找到需要的书签' }[path]))
    assert.match(chinese, /<html lang="zh-CN"/)
    assert.ok(chinese.includes(`<link rel="canonical" href="https://forgeturl.com/zh/${path}">`))
    for (const variant of [html, chinese]) {
      assert.ok(variant.includes(`hreflang="zh-CN" href="https://forgeturl.com/zh/${path}"`))
      assert.ok(variant.includes(`hreflang="en" href="https://forgeturl.com/${path}"`))
    }
    assert.ok(read('zh/index.html').includes(`href="/zh/${path}"`))
  }
})

test('crawler resources are valid files and sitemap contains public pages only', () => {
  const robots = read('robots.txt')
  assert.match(robots, /User-agent: \*/)
  assert.match(robots, /Allow: \//)
  assert.match(robots, /Sitemap: https:\/\/forgeturl.com\/sitemap.xml/)
  assert.ok(!robots.includes('<html'))
  const sitemap = read('sitemap.xml')
  assert.match(sitemap, /<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9"/)
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
  assert.deepEqual(urls.sort(), ['https://forgeturl.com/', 'https://forgeturl.com/zh/', 'https://forgeturl.com/privacy', 'https://forgeturl.com/terms', 'https://forgeturl.com/changelog', 'https://forgeturl.com/zh/privacy', 'https://forgeturl.com/zh/terms', 'https://forgeturl.com/zh/changelog', ...guidePaths.map(path => 'https://forgeturl.com' + path)].sort())
  assert.ok(!sitemap.includes('lastmod'), 'Do not manufacture freshness dates')
})

test('each guide is a crawlable bilingual article with a matching answer, steps, table and breadcrumb', () => {
  const titles = new Set()
  for (const path of guidePaths) {
    const zh = path.startsWith('/zh/')
    const locale = zh ? 'zh-CN' : 'en'
    const enPath = path.replace(/^\/zh\//, '/')
    const html = read(path.slice(1) + '.html')
    const canonical = 'https://forgeturl.com' + path
    const article = html.match(/<article\b[^>]*>([\s\S]+?)<\/article>/)[1]
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1)
    assert.ok(html.includes('<html lang="' + locale + '"'))
    assert.ok(html.includes('rel="canonical" href="' + canonical + '"'))
    assert.ok(html.includes('hreflang="en" href="https://forgeturl.com' + enPath + '"'))
    assert.ok(html.includes('hreflang="zh-CN" href="https://forgeturl.com/zh' + enPath + '"'))
    assert.ok(html.includes('hreflang="x-default" href="https://forgeturl.com' + enPath + '"'))
    assert.match(html, /name="robots" content="index, follow/)
    assert.match(article, /class="answer"/)
    assert.match(article, /<table\b/)
    assert.equal((article.match(/<li[\s>]/g) || []).length, 3)
    assert.ok(read(zh ? 'zh/index.html' : 'index.html').includes('href="' + path + '"'))
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1])['@graph']
    const doc = graph.find(item => item['@type'] === 'TechArticle')
    assert.ok(article.includes(doc.headline))
    assert.equal(doc.url, canonical)
    assert.equal(doc.inLanguage, locale)
    assert.equal(graph.find(item => item['@type'] === 'BreadcrumbList').itemListElement.at(-1).item, canonical)
    const title = html.match(/<title>(.+?)<\/title>/)[1]
    assert.equal((title.match(/ForgetURL/g) || []).length, 1)
    titles.add(title)
  }
  assert.equal(titles.size, 6)
})

test('private and invalid routes use a noindex shell instead of the indexable homepage', () => {
  for (const path of ['app-shell.html', '404.html']) {
    const html = read(path)
    assert.match(html, /<meta name="robots" content="noindex, nofollow"/)
    assert.ok(!html.includes('rel="canonical"'))
    assert.ok(!html.includes('application/ld+json'))
  }
})
