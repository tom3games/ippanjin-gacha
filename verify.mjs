import './mute-auto.mjs'
import { MUTE_LAUNCH, muteContext } from './mute.mjs'
// 一般人ガチャの検査。node verify.mjs（VPORT で番号を変えられる）
import { chromium, webkit } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync, existsSync } from 'node:fs'
const ROOT = import.meta.dirname
mkdirSync(ROOT + '/shots', { recursive: true })
const PORT = Number(process.env.VPORT || 6361)
const server = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 600))
const URL0 = `http://localhost:${PORT}/`
let pass = 0, fail = 0
const results = []
async function t(name, fn) {
  try { const r = await fn(); if (r === false) throw new Error('false'); pass++; results.push(`ok   ${name}${r && r !== true ? '  ' + JSON.stringify(r) : ''}`) }
  catch (e) { fail++; results.push(`FAIL ${name}  ${e.message.split('\n')[0]}`) }
}
const expect = (c, msg) => { if (!c) throw new Error(msg) }
async function open(browser, opts = {}, q = '', keep = false) {
  const ctx = await browser.newContext({ locale: 'ja-JP', viewport: { width: 390, height: 844 }, ...opts })
  await muteContext(ctx)
  if (!keep) await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('k')) { localStorage.clear(); sessionStorage.setItem('k', 1) } } catch (e) {} })
  const p = await ctx.newPage(); p.errs = []
  p.on('pageerror', e => p.errs.push('pageerror ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')))
  p.on('console', m => { if (m.type() === 'error') p.errs.push('console ' + m.text()) })
  p.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)/.test(r.url())) p.errs.push('reqfail ' + r.url()) })
  p.on('response', r => { if (r.status() >= 400) p.errs.push('http ' + r.status() + ' ' + r.url()) })
  await p.goto(URL0 + q); await p.waitForFunction(() => window.__igReady, null, { timeout: 15000 }); await p.waitForTimeout(300)
  return p
}
const fit = q => q.evaluate(() => {
  const H = innerHeight, W = document.documentElement.clientWidth, de = document.documentElement, over = []
  if (de.scrollHeight > H + 1) over.push('page:' + de.scrollHeight)
  if (de.scrollWidth > W + 1) over.push('width:' + de.scrollWidth)
  for (const el of document.querySelectorAll('main:not([hidden]) button,main:not([hidden]) .tsign,#board,#cardOv:not([hidden]) button,#cardOv:not([hidden]) .card,main:not([hidden]) .sheet,#peelOv:not([hidden]) #bigSlip')) {
    if (!el.offsetParent || el.closest('#zGrid')) continue
    const r = el.getBoundingClientRect(); if (r.bottom > H + 1 || r.top < -1 || r.right > W + 1 || r.left < -1) over.push((el.id || el.className) + ':' + Math.round(r.top) + '-' + Math.round(r.bottom))
  }
  return { H, over: over.slice(0, 6) }
})
// くじを本物の指（マウス）で押して、上にめくる
async function takeAndPeel(p, i, mode = 'drag') {
  const s = await p.evaluate(i => ig.slipXY(i), i)
  await p.mouse.click(s.x, s.y); await p.waitForSelector('#peelOv:not([hidden])', { timeout: 3000 })
  const q = await p.evaluate(() => ig.peelXY())
  if (mode === 'tap') await p.mouse.click(q.x, q.y)
  else { await p.mouse.move(q.x, q.y); await p.mouse.down(); for (let k = 1; k <= 10; k++) { await p.mouse.move(q.x, q.y - q.h * 0.08 * k); await p.waitForTimeout(16) } await p.mouse.up() }
  await p.waitForSelector('#cardOv:not([hidden])', { timeout: 6000 })
}
async function playOut(p) {
  for (let k = 0; k < 40; k++) {
    if (await p.isVisible('#vEnd')) return
    if (await p.isVisible('#cardOv')) { await p.click('#bNext'); await p.waitForTimeout(60); continue }
    const i = await p.evaluate(() => ig.st.board.findIndex(s => !s.used))
    await takeAndPeel(p, i, 'tap')
  }
}

const browser = await chromium.launch(MUTE_LAUNCH)
let p = await open(browser)
await t('起動時にエラーが出ない', async () => { expect(p.errs.length === 0, p.errs.join(' | ')) })
await t('写真が全員分ある（人50人＋背景）', async () => {
  const miss = await p.evaluate(() => ig.D.PEOPLE.map(x => x.id).concat(['bg'])) .then(ids => ids.filter(id => !existsSync(`${ROOT}/img/${id}.webp`)))
  expect(miss.length === 0, '無い: ' + miss.join(','))
  return { people: await p.evaluate(() => ig.D.PEOPLE.length) }
})
await t('拡大止め・OGP 一式', async () => {
  const r = await p.evaluate(() => ({ vp: document.querySelector('meta[name=viewport]').content, og: ['og:title', 'og:description', 'og:image', 'og:url'].every(k => document.querySelector(`meta[property="${k}"]`)), tw: !!document.querySelector('meta[name="twitter:card"]'), ta: getComputedStyle(document.documentElement).touchAction }))
  expect(/maximum-scale=1/.test(r.vp) && /user-scalable=no/.test(r.vp) && r.og && r.tw && /manipulation/.test(r.ta), JSON.stringify(r))
})
await t('等級: 割合どおり・全員が出る・特賞は左右差を気にするグラドルだけ・サラリーマンは「家族のために働くスーパーマン」', async () => {
  const r = await p.evaluate(() => { const st = ig.G.newRound(7), c = {}, who = {}; for (let i = 0; i < 200000; i++) { const b = ig.G.prize(st.r); c[b.k] = (c[b.k] || 0) + 1; who[b.id] = 1 } return { c, n: Object.keys(who).length, all: ig.D.PEOPLE.length, s: ig.D.PEOPLE.filter(x => x.r === 's').map(x => x.id), sato: ig.D.PEOPLE.find(x => x.id === 'c21').d } })
  const pct = k => r.c[k] / 2000
  expect(Math.abs(pct('c') - 55) < 1 && Math.abs(pct('b') - 28) < 1 && Math.abs(pct('a') - 13) < 1 && Math.abs(pct('s') - 4) < 0.5 && r.n === r.all && r.s.join() === 'c43' && r.sato.startsWith('いつも家族のために働くスーパーマン') && r.all === 50, JSON.stringify(r))
  return { c: Math.round(pct('c')), b: Math.round(pct('b')), a: Math.round(pct('a')), s: pct('s').toFixed(1) }
})
await p.screenshot({ path: ROOT + '/shots/v-title.png' })
await t('スタート画面: 3枚の写真が題名とボタンの間に収まる', async () => {
  const r = await p.evaluate(() => { const h = document.querySelector('.tsign').getBoundingClientRect(), b = document.querySelector('.tBottom').getBoundingClientRect(); const fs = [...document.querySelectorAll('#fan i')].map(e => e.getBoundingClientRect()); return { ok: fs.every(f => f.top >= h.bottom - 2 && f.bottom <= b.top + 2 && f.width > 60), hb: Math.round(h.bottom), bt: Math.round(b.top), f: fs.map(f => [Math.round(f.top), Math.round(f.bottom)]) } })
  expect(r.ok, JSON.stringify(r))
})
await t('くじを本物の指で押して、上にめくるとカードが出る（10円玉が1枚減る）', async () => {
  await p.click('#bStart'); await p.waitForTimeout(300); await p.screenshot({ path: ROOT + '/shots/v-play.png' })
  await takeAndPeel(p, 7, 'drag'); await p.waitForTimeout(400); await p.screenshot({ path: ROOT + '/shots/v-card.png' })
  const r = await p.evaluate(() => ({ coins: ig.st.coins, used: ig.st.board.filter(s => s.used).length, own: Object.keys(ig.own).length, name: document.querySelector('#cardBox h3').textContent, ph: getComputedStyle(document.querySelector('#cardBox .ph')).backgroundImage, d: document.querySelector('#cardBox p').textContent }))
  expect(r.coins === 9 && r.used === 1 && r.own === 1 && r.name && /img\/\w+\.webp/.test(r.ph) && r.d, JSON.stringify(r)); return r.name
})
await t('めくりかけで離すと戻る（めくれない）', async () => {
  await p.click('#bNext'); await p.waitForTimeout(100)
  const s = await p.evaluate(() => ig.slipXY(3)); await p.mouse.click(s.x, s.y); await p.waitForSelector('#peelOv:not([hidden])')
  const q = await p.evaluate(() => ig.peelXY()); await p.mouse.move(q.x, q.y); await p.mouse.down(); await p.mouse.move(q.x, q.y - q.h * 0.15, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(500)
  const r = await p.evaluate(() => ({ peel: !document.querySelector('#peelOv').hidden, card: !document.querySelector('#cardOv').hidden }))
  expect(r.peel && !r.card, JSON.stringify(r))
  await p.mouse.click(q.x, q.y); await p.waitForSelector('#cardOv:not([hidden])', { timeout: 6000 }); await p.click('#bNext')
})
await t('使ったくじは押せない・めくっている間は他のくじが押せない', async () => {
  const before = await p.evaluate(() => ig.st.coins)
  const s = await p.evaluate(() => ig.slipXY(7)); await p.mouse.click(s.x, s.y); await p.waitForTimeout(200)
  const r = await p.evaluate(() => ({ coins: ig.st.coins, ov: !document.querySelector('#peelOv').hidden }))
  expect(r.coins === before && !r.ov, JSON.stringify(r))
})
await t('等級ごとの出方: 特賞は「特賞」の大当たり（紙吹雪・ベル）の後にカード', async () => {
  await p.evaluate(() => { ig.fast(true); const s = ig.st.board.find(s => !s.used); s.prize = { k: 's', id: 'c43' } })
  const i = await p.evaluate(() => ig.st.board.findIndex(s => !s.used && s.prize.k === 's'))
  const bell0 = await p.evaluate(() => ig.played.bell || 0)
  const sxy = await p.evaluate(i => ig.slipXY(i), i); await p.mouse.click(sxy.x, sxy.y); await p.waitForSelector('#peelOv:not([hidden])')
  const q = await p.evaluate(() => ig.peelXY()); await p.mouse.click(q.x, q.y)
  await p.waitForSelector('#atari:not([hidden])', { timeout: 3000 }); const at = await p.evaluate(() => ({ t: document.querySelector('#atariT').textContent, kami: document.querySelectorAll('#kami i').length }))
  await p.waitForSelector('#cardOv:not([hidden])', { timeout: 6000 })
  const r = await p.evaluate(() => ({ cls: document.querySelector('#cardBox .card').className, d: document.querySelector('#cardBox p').textContent, bell: ig.played.bell }))
  expect(at.t === '特賞' && at.kami >= 40 && /card s/.test(r.cls) && /左右差/.test(r.d) && r.bell - bell0 >= 12, JSON.stringify({ at, r }))
  await p.evaluate(() => ig.fast(false)); await p.screenshot({ path: ROOT + '/shots/v-card-s.png' }); await p.click('#bNext')
})
await t('最後まで引くと結果（本日の当たり・一番の当たり・10枚）', async () => {
  await p.evaluate(() => ig.fast(true)); await playOut(p); await p.waitForSelector('#vEnd:not([hidden])', { timeout: 8000 }); await p.waitForTimeout(300)
  await p.screenshot({ path: ROOT + '/shots/v-end.png' })
  const r = await p.evaluate(() => ({ th: document.querySelectorAll('#thumbs i').length, best: document.querySelector('#best b')?.textContent, btn: ['#bAgain', '#bPost', '#bOther', '#bZukan2'].map(s => !!document.querySelector(s).offsetParent) }))
  expect(r.th === 10 && r.best && r.btn.every(Boolean), JSON.stringify(r))
})
await t('結果の画像（1080x1350 の JPEG）が結果画面を出した時にできている', async () => {
  const r = await p.evaluate(async () => { const bl = await window.__igShare(); const bm = await createImageBitmap(bl); return { type: bl.type, size: bl.size, w: bm.width, h: bm.height } })
  expect(r.type === 'image/jpeg' && r.size > 100000 && r.size < 1500000 && r.w === 1080 && r.h === 1350, JSON.stringify(r)); return r
})
await t('共有の文に一番の当たり（架空の人）の名前と等級', async () => {
  const r = await p.evaluate(async () => { const o = window.open, got = []; window.open = u => { got.push(decodeURIComponent(u)); return null }; document.querySelector('#bPost').click(); await new Promise(r => setTimeout(r, 300)); window.open = o; return got[0] })
  expect(/一般人ガチャで(3等|2等|1等|特賞)の「.+」を引いた。/.test(r) && /tom3games\.com\/play\/ippanjin-gacha/.test(r), r)
})
await t('図鑑: 引いた人は写真と回数・まだの人は ？・重ならない', async () => {
  await p.click('#bZukan2'); await p.waitForTimeout(300); await p.screenshot({ path: ROOT + '/shots/v-zukan.png' })
  const r = await p.evaluate(() => { const cells = [...document.querySelectorAll('.zc')]; const rs = cells.map(e => e.getBoundingClientRect()); let ov = 0; for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) { const a = rs[i], c = rs[j]; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) ov++ } return { n: cells.length, all: ig.D.PEOPLE.length, own: cells.filter(c => !c.classList.contains('no')).length, want: Object.keys(ig.own).length, ov } })
  expect(r.n === r.all && r.own === r.want && r.ov === 0, JSON.stringify(r))
  await p.click('.zc:not(.no)'); await p.waitForSelector('#cardOv:not([hidden])'); const b = await p.textContent('#bNext'); await p.click('#bNext'); expect(b === 'とじる', b)
})
await t('音: 録音素材が鳴っている（10円玉・めくる・カード）・実際には無音', async () => {
  const r = await p.evaluate(() => ({ p: ig.played, m: window.__muteOk && window.__muteOk() }))
  expect(r.p.coin > 0 && r.p.peel > 0 && (r.p.card > 0 || r.p.open > 0) && r.m, JSON.stringify(r))
})
await t('図鑑は開き直しても残る', async () => {
  const n = await p.evaluate(() => Object.keys(ig.own).length)
  await p.reload(); await p.waitForFunction(() => window.__igReady)
  const m = await p.evaluate(() => Object.keys(ig.own).length); expect(n === m && n > 0, n + ' ' + m)
})
await t('英語: 画面の文字が英語・紹介文も英語', async () => {
  await p.click('#bLang'); await p.waitForTimeout(200)
  const a = await p.evaluate(() => [document.querySelector('#bStart').textContent, document.querySelector('#tSub').textContent, document.querySelector('#bZukan').textContent])
  await p.click('#bZukan'); await p.click('.zc:not(.no)'); await p.waitForSelector('#cardOv:not([hidden])')
  const c = await p.evaluate(() => [document.querySelector('#cardBox h3').textContent, document.querySelector('#cardBox p').textContent, document.querySelector('#cardBox .rk').textContent].join('|'))
  await p.click('#bNext'); await p.click('#bZBack'); await p.click('#bLang')
  expect(a[0] === 'Draw' && !/[ぁ-んァ-ン一-龠]/.test(a.join('') + c), a.join('|') + ' / ' + c); return c
})
await t('遊ぶ画面では言語ボタンを隠す', async () => {
  await p.click('#bStart'); await p.waitForTimeout(200); const h = await p.evaluate(() => document.querySelector('#bLang').hidden); expect(h, h)
})
await t('エラーなし（ここまで）', async () => { expect(p.errs.length === 0, p.errs.join(' | ')) })
await p.context().close()

// スマホ縦3サイズ × 全画面
for (const [w, h, name] of [[360, 640, 'small'], [390, 844, 'phone'], [430, 932, 'max']]) {
  const q = await open(browser, { viewport: { width: w, height: h } }, '?seed=4')
  const views = {}
  views.title = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-title.png` })
  await q.click('#bHow'); views.how = await fit(q); await q.click('#howBtn')
  await q.click('#bStart'); await q.waitForTimeout(250); views.play = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-play.png` })
  const s = await q.evaluate(() => ig.slipXY(0)); await q.mouse.click(s.x, s.y); await q.waitForSelector('#peelOv:not([hidden])'); views.peel = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-peel.png` })
  const pq = await q.evaluate(() => ig.peelXY()); await q.mouse.click(pq.x, pq.y); await q.waitForSelector('#cardOv:not([hidden])', { timeout: 6000 }); await q.waitForTimeout(500)
  views.card = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-card.png` })
  await q.evaluate(() => ig.fast(true)); await playOut(q); await q.waitForSelector('#vEnd:not([hidden])'); await q.waitForTimeout(300); views.end = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-end.png` })
  await q.click('#bZukan2'); views.zukan = await fit(q); await q.screenshot({ path: `${ROOT}/shots/${name}-zukan.png` })
  for (const k in views) await t(`一画面に収まる ${name} ${w}x${h} ${k}`, async () => { expect(views[k].over.length === 0, JSON.stringify(views[k])) })
  await t(`${name}: エラーなし`, async () => { expect(q.errs.length === 0, q.errs.join(' | ')) })
  await q.context().close()
}
// X のアプリ内（下に 52px のバー）
{
  const q = await open(browser, { viewport: { width: 390, height: 760 } }, '?inapp=x')
  await t('X のアプリ内: スタートのボタンが下のバーにかからない', async () => { const r = await q.evaluate(() => { const b = document.querySelector('#bStart').getBoundingClientRect(); return { b: Math.round(b.bottom), H: innerHeight } }); expect(r.b <= r.H - 52, JSON.stringify(r)); return r })
  await q.context().close()
}
await browser.close()

// WebKit（iPhone 相当）
const wb = await webkit.launch(), wp = await open(wb, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
await t('WebKit: タップで始めて、くじをタップしてめくれる', async () => {
  await wp.tap('#bStart'); await wp.waitForTimeout(300)
  const s = await wp.evaluate(() => ig.slipXY(2)); await wp.touchscreen.tap(s.x, s.y); await wp.waitForSelector('#peelOv:not([hidden])', { timeout: 3000 })
  const q = await wp.evaluate(() => ig.peelXY()); await wp.touchscreen.tap(q.x, q.y); await wp.waitForSelector('#cardOv:not([hidden])', { timeout: 6000 })
  expect(await wp.evaluate(() => ig.st.coins === 9))
})
await t('WebKit: 2本指の touchmove を止める', async () => {
  const r = await wp.evaluate(() => { const e = new Event('touchmove', { cancelable: true, bubbles: true }); Object.defineProperty(e, 'touches', { value: [{}, {}] }); document.body.dispatchEvent(e); return e.defaultPrevented })
  expect(r, r)
})
await t('WebKit: 実際には無音', async () => { const r = await wp.evaluate(() => window.__muteOk()); expect(r, r) })
await t('WebKit: エラーなし', async () => { expect(wp.errs.length === 0, wp.errs.join('|')) })
await wb.close()
server.kill()
console.log(results.join('\n'))
console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
