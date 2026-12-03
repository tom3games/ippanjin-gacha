window.__jsUp = true
;(function () {
  const D = window.IG_DATA, G = window.IG
  const $ = s => document.querySelector(s)
  const Q = new URLSearchParams(location.search)
  const KEY = 'ippanjin-gacha'
  let save = { own: {}, lang: null, mute: false }
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')) } catch (e) {}
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)) } catch (e) {} }
  let L = Q.get('lang') || save.lang || ((navigator.language || 'ja').startsWith('ja') ? 'ja' : 'en'); if (L !== 'en') L = 'ja'
  const U = () => D.UI[L]
  const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k])
  const fast = () => !!window.__igFast
  const T = () => fast() ? 0.02 : 1
  const P = Object.fromEntries(D.PEOPLE.map(x => [x.id, x]))
  const R = Object.fromEntries(D.RARS.map(x => [x.k, x]))
  const pick = a => a[Math.floor(Math.random() * a.length)]
  const nm = x => L === 'ja' ? x.ja : x.en
  const rk = k => L === 'ja' ? R[k].ja : R[k].en
  const img = id => `img/${id}.webp`
  if (/Twitter/i.test(navigator.userAgent) || Q.get('inapp') === 'x') document.documentElement.style.setProperty('--inapp-bot', '52px')

  // ---- 音 ----
  Snd.muted = !!save.mute
  Snd.def({
    coin: 'snd/coin.mp3', pop: ['snd/peel1.mp3', 'snd/peel2.mp3'], rattle: ['snd/dice-shake-1.mp3', 'snd/dice-shake-2.mp3', 'snd/dice-shake-3.mp3'], drop: ['snd/die-throw-1.mp3', 'snd/die-throw-2.mp3'], card: ['snd/card-slide-1.mp3', 'snd/card-slide-2.mp3'], open: 'snd/cards-pack-open-1.mp3', place: 'snd/card-place-1.mp3',
    bell: 'snd/bell_02.mp3', chime: ['snd/bell_ding1.mp3', 'snd/bell_ding3.mp3'], j0: 'snd/jingles_SAX00.mp3', j3: 'snd/jingles_SAX03.mp3', jp: 'snd/jingles_PIZZA07.mp3', furin: 'snd/furin.mp3',
  })
  const played = {}
  function sfx(n, o) { played[n] = (played[n] || 0) + 1; try { return Snd.play(n, o) } catch (e) { return null } }
  function ring(n, vol) { for (let i = 0; i < n; i++) sfx('bell', { delay: i * 0.09 + Math.random() * 0.025, vol: vol || 0.55, rate: 0.96 + Math.random() * 0.1 }) }
  const ambOn = () => { try { Snd.init(); Snd.loop('amb', 'snd/street.mp3', 0.16, 0.8) } catch (e) {} }
  function muteIco() { $('#bMute').style.opacity = Snd.muted ? 0.45 : 1; $('#bMute').setAttribute('aria-pressed', Snd.muted ? 'true' : 'false') }
  $('#bMute').onclick = () => { Snd.init(); Snd.setMute(!Snd.muted); save.mute = Snd.muted; store(); muteIco() }
  muteIco()

  // ---- 言語・画面 ----
  function applyLang() {
    const u = U(); document.documentElement.lang = L; $('#bLang').textContent = L === 'ja' ? 'EN' : 'JA'
    $('#tSeries').textContent = u.series; $('#t1').textContent = u.t1; $('#t2').textContent = u.t2; $('#tSub').textContent = u.sub
    $('#bStart').textContent = u.start; $('#bZukan').textContent = u.zukan; $('#bHow').textContent = u.howto; $('#tNote').textContent = u.note; $('#tReq').textContent = u.req
    $('#mPrice').textContent = L === 'ja' ? '1回 10円' : '10 yen a turn'; $('#mName').textContent = L === 'ja' ? '一般人' : 'FOLKS'; $('#knob').setAttribute('aria-label', u.turn)
    $('#shop').dataset.who = u.shop; $('#capT').textContent = u.open
    $('#bRetry').textContent = u.again; $('#bZukan2').textContent = u.zukan; $('#bBack').textContent = u.back; $('#bPostOneT').textContent = u.post;
    $('#zT').textContent = u.zukan; $('#bZBack').textContent = u.back; $('#bHome').textContent = u.back; $('#loadT').textContent = u.load
    $('#howT').textContent = u.howto; $('#howBtn').textContent = u.close; $('#howNote').textContent = u.note
    $('#howBody').innerHTML = ''; for (const s of u.how) { const li = document.createElement('li'); li.textContent = s; $('#howBody').appendChild(li) }
    document.title = L === 'ja' ? '一般人ガチャ | 駄菓子屋のガチャガチャで、そのへんの人を集める' : 'Random Folks Gacha'
    placeTitle()
  }
  $('#bLang').onclick = () => { L = L === 'ja' ? 'en' : 'ja'; save.lang = L; store(); applyLang(); if (!$('#vZukan').hidden) renderZukan(); if (!$('#vEnd').hidden) renderEnd(); if (!$('#vResult').hidden && lastRes) showResult(lastRes.p, lastRes.isNew, true) }
  function show(v) { for (const id of ['vTitle', 'vPlay', 'vResult', 'vEnd', 'vZukan']) $('#' + id).hidden = id !== v; $('#bLang').hidden = v === 'vPlay'; $('#bHome').hidden = v !== 'vPlay'; if (v === 'vTitle') placeTitle() }
  function say(k) { const s = $('#shop'); s.textContent = pick(D.SHOP[L][k]) }

  // スタート画面の3枚は、題名の字の下端からボタンの上端までに収める
  const FAN = ['c01', 'c21', 'c12']
  document.querySelectorAll('#fan i').forEach((e, i) => { e.style.backgroundImage = `url(${img(FAN[i])})` })
  function placeTitle() {
    if ($('#vTitle').hidden) return
    requestAnimationFrame(() => {
      const h = $('.tsign').getBoundingClientRect(), b = $('.tBottom').getBoundingClientRect()
      const top = h.bottom + 14, H = Math.max(80, (b.top - 14 - top) * 0.88) // 傾けた角が下にはみ出す分を空ける
      const f = $('#fan'); f.style.setProperty('--fanTop', top + 'px'); f.style.setProperty('--fanH', H + 'px')
    })
  }
  addEventListener('resize', placeTitle); if (window.visualViewport) visualViewport.addEventListener('resize', placeTitle)
  // 横丁がボタンの列の下に広告を足すと列が上がるので、写真3枚を置き直す
  if (window.ResizeObserver) new ResizeObserver(() => placeTitle()).observe($('.tBottom'))

  // ---- 遊ぶ（駄菓子屋のガチャガチャ）----
  let st = null, busy = false, cur = null, hinted = false
  const CAPC = ['#f4a6b8', '#9cc8f0', '#9fd8a8', '#f9d56e', '#d9b3f0']
  const GOLD = '#e0b43a'   // シークレットだけ金のカプセル（出た瞬間に分かる）
  function coins() {
    const c = $('#coins'); c.innerHTML = ''
    for (let i = 0; i < D.COINS; i++) { const e = document.createElement('i'); if (i >= st.coins) e.className = 'used'; c.appendChild(e) }
  }
  // 丸いケースの中のカプセル
  function fillDome() {
    const c = $('#caps'); c.innerHTML = ''
    const pos = [[8,52],[30,58],[52,56],[72,50],[18,74],[40,76],[62,74],[80,70],[26,38],[48,36],[68,32],[12,30],[86,40],[38,18],[58,16],[4,8]]
    pos.forEach(([x, y], i) => { const e = document.createElement('i'); e.style.left = x + '%'; e.style.top = y + '%'; e.style.setProperty('--c', i === 9 ? GOLD : CAPC[(i * 3) % CAPC.length]); e.style.transform = `rotate(${(i * 47) % 360}deg)`; c.appendChild(e) })
  }
  function placeFinger(on) {
    const f = $('#finger'); if (hinted && on === 'knob') { f.hidden = true; return }
    const t = on === 'cap' ? $('#outCap') : $('#knob'); if (!t || t.hidden) { f.hidden = true; return }
    const r = t.getBoundingClientRect(), w = $('#mWrap').getBoundingClientRect()
    f.style.left = (r.left - w.left + r.width * 0.55) + 'px'; f.style.top = (r.top - w.top + r.height * 0.45) + 'px'; f.hidden = false
  }
  function start() {
    ambOn(); sfx('coin', { vol: 0.7 })
    st = G.newRound(Number(Q.get('seed')) || (Date.now() % 1e9)); busy = false; cur = null
    $('#outCap').hidden = true; knobA = 0; setKnob(0, true)
    show('vPlay'); coins(); fillDome(); say('hi'); requestAnimationFrame(() => placeFinger('knob'))
  }
  // ハンドル: 指で時計回りに1周まわすと1つ出る（戻す向きには回らない）。押すだけでも1周まわる
  let knobA = 0, turn = null
  const knob = $('#knob')
  function setKnob(a, instant) { knob.style.transition = instant ? 'none' : ''; knob.style.transform = `rotate(${a}rad)` }
  const angOf = e => { const r = knob.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) }
  knob.addEventListener('pointerdown', e => {
    if (busy || !st || st.coins <= 0 || cur) return
    Snd.init(); turn = { a: angOf(e), cum: 0, t: performance.now(), step: 0 }; try { knob.setPointerCapture(e.pointerId) } catch (er) {}
  })
  knob.addEventListener('pointermove', e => {
    if (!turn) return
    const a = angOf(e); let d = a - turn.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; turn.a = a
    if (d <= 0) return
    if (!turn.started) { turn.started = 1; hinted = true; $('#finger').hidden = true; $('.dome').classList.add('shake') }
    turn.cum += d; setKnob(knobA + turn.cum, true)
    const step = Math.floor(turn.cum / (Math.PI / 2)); if (step > turn.step) { turn.step = step; sfx('rattle', { vol: 0.5 }) }
    if (turn.cum >= Math.PI * 2) { const t = turn; turn = null; knobA += t.cum; dispense() }
  })
  const knobUp = () => {
    if (!turn) return
    const t = turn; turn = null
    if (t.cum < 0.15 && performance.now() - t.t < 450) return autoTurn()
    knobA += t.cum; $('.dome').classList.remove('shake')
  }
  knob.addEventListener('pointerup', knobUp); knob.addEventListener('pointercancel', knobUp)
  function autoTurn() {
    if (busy || !st || st.coins <= 0 || cur) return
    const run = st
    busy = true; hinted = true; $('#finger').hidden = true; $('.dome').classList.add('shake')
    const left = Math.PI * 2 - ((knobA % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) || Math.PI * 2
    knob.style.transition = `transform ${0.9 * T()}s cubic-bezier(.4,.1,.4,1)`; knobA += left; knob.style.transform = `rotate(${knobA}rad)`
    for (let i = 0; i < 4; i++) sfx('rattle', { vol: 0.5, delay: i * 0.22 * T() })
    setTimeout(() => { if (st !== run) return; busy = false; dispense() }, 950 * T())
  }
  function dispense() {
    if (cur || !st || st.coins <= 0) return
    busy = true
    const p = G.draw(st); if (window.__igForce) { Object.assign(p, window.__igForce); window.__igForce = null }  // 検査用
    cur = { p, col: p.k === 's' ? GOLD : CAPC[Math.floor(Math.random() * CAPC.length)] }
    sfx('coin', { vol: 0.8 }); coins()
    const run = st
    setTimeout(() => {
      if (st !== run) return
      $('.dome').classList.remove('shake'); sfx('drop', { vol: 0.8 })
      const c = $('#outCap'); c.style.setProperty('--c', cur.col); c.hidden = false; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in')
      busy = false; say(p.k === 's' ? 'gold' : 'out1')
      setTimeout(() => placeFinger('cap'), 500 * T())
    }, 350 * T())
  }
  // 出てきたカプセルを押すと大きく出して、押すとパカッと開く
  $('#outCap').onclick = () => {
    if (!cur || busy) return
    $('#finger').hidden = true; Snd.init()
    const b = $('#bigCap'); b.className = 'cap' + (cur.p.k === 's' ? ' s' : ''); b.style.setProperty('--c', cur.col)
    $('#capHint').hidden = false; $('#capOv').hidden = false; opened = false
  }
  let opened = false
  // 開けるのは指を離した瞬間（click だと、ダブルタップ拡大止めの処理に素早い2回目のタップを捨てられる）
  $('#capOv').addEventListener('pointerup', () => {
    if (opened || !cur) return; opened = true
    $('#bigCap').classList.add('open'); $('#capHint').hidden = true; sfx('pop', { vol: 0.8 })
    const run = st
    setTimeout(() => { if (st !== run || !cur) return; $('#capOv').hidden = true; $('#outCap').hidden = true; reveal(cur.p) }, 650 * T())
  })
  // 等級ごとの出方: N は静か・R は光る音・SR は光ってベル・シークレットは大当たり（ベル・紙吹雪・「シークレット！」）
  function reveal(p) {
    const isNew = G.add(save.own, p); store(); say(p.k)
    if (p.k === 's') return atari(() => showResult(p, isNew))
    if (p.k === 'a') { flash(); ring(6, 0.6); sfx('chime', { vol: 0.5, delay: 0.2 }); sfx('j3', { vol: 0.45, delay: 0.35 }) }
    else if (p.k === 'b') { sfx('open', { vol: 0.8 }); sfx('chime', { vol: 0.4, delay: 0.1 }) }
    else sfx('card', { vol: 0.8 })
    showResult(p, isNew)
  }
  function flash() { const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go') }
  function atari(then) {
    const a = $('#atari'), k = $('#kami')
    $('#atariT').textContent = L === 'ja' ? 'シークレット！' : 'SECRET!'; k.innerHTML = ''
    const cols = ['#c8281e', '#fff', '#f3c74a', '#e85a6b', '#9cc8f0']
    for (let i = 0; i < 50; i++) { const e = document.createElement('i'); e.style.left = (Math.random() * 100).toFixed(1) + '%'; e.style.background = cols[i % cols.length]; e.style.setProperty('--d', (1.2 + Math.random() * 1).toFixed(2) + 's'); e.style.setProperty('--w', (Math.random() * 1.6 - 0.8).toFixed(2)); e.style.animationDelay = (Math.random() * 0.4).toFixed(2) + 's'; k.appendChild(e) }
    a.hidden = false; a.classList.remove('go'); void a.offsetWidth; a.classList.add('go'); flash()
    ring(14, 0.7); sfx('jp', { vol: 0.55, delay: 0.3 })
    const run = st
    setTimeout(() => { a.hidden = true; if (st === run) then() }, 1500 * T())
  }
  let viewOnly = false
  function cardEl(p, isNew) {
    const x = P[p.id], el = document.createElement('div'); el.className = 'card ' + p.k
    el.innerHTML = '<div class="ph"><span class="rk"></span></div><h3></h3><p></p>'
    el.querySelector('.ph').style.backgroundImage = `url(${img(x.id)})`
    el.querySelector('.rk').textContent = rk(p.k); el.querySelector('h3').textContent = nm(x); el.querySelector('p').textContent = L === 'ja' ? x.d : x.de
    if (isNew) { const n = document.createElement('span'); n.className = 'nw'; n.textContent = U().newTag; el.querySelector('.ph').appendChild(n) }
    return el
  }
  function showCard(p, isNew, view) {
    viewOnly = !!view
    const o = $('#cardOv'); o.className = p.k; $('#cardBox').innerHTML = ''; $('#cardBox').appendChild(cardEl(p, isNew))
    $('#bNext').textContent = view ? U().close : st && st.coins > 0 ? U().next : U().toEnd
    o.hidden = false
  }
  // 図鑑からカードを見る時だけ（とじる）
  $('#bNext').onclick = () => { $('#cardOv').hidden = true; sfx('place', { vol: 0.4 }) }

  // ---- 1回ごとの結果画面（カード・もう1回まわす・Xでポスト・戻る。下に横丁の支援リンクと広告）----
  let lastRes = null, oneBlob = null, oneP = null
  // カードを結果画面の空きに合わせる。まず幅で合わせ、それでも高い時は写真を低くし、最後に紹介文を2行で切る（はみ出してボタンに重ならない）
  function fitCard() {
    const w = $('#rWrap'), c = $('#rBox .card'); if (!c || $('#vResult').hidden) return
    const ph = c.querySelector('.ph'); ph.style.height = ''; ph.style.aspectRatio = ''; c.classList.remove('tight')
    const H = w.clientHeight - 12, maxW = Math.min(300, innerWidth * 0.84), minW = Math.min(maxW, 210)
    let cw = maxW
    for (let i = 0; i < 3; i++) { c.style.width = cw + 'px'; const textH = c.offsetHeight - ph.offsetHeight; cw = Math.max(minW, Math.min(maxW, (H - textH) * 0.75)) }
    c.style.width = cw + 'px'
    if (c.offsetHeight > H) c.classList.add('tight')
    if (c.offsetHeight > H) { ph.style.aspectRatio = 'auto'; ph.style.height = Math.max(60, H - (c.offsetHeight - ph.offsetHeight)) + 'px' }
  }
  if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(fitCard)).observe($('#rWrap'))
  function showResult(p, isNew, relang) {
    lastRes = { p, isNew }
    const u = U(), v = $('#vResult'); v.className = 'view ' + p.k
    $('#rBox').innerHTML = ''; $('#rBox').appendChild(cardEl(p, isNew))
    const n = st ? st.got.length : 1
    $('#rT').textContent = L === 'ja' ? `${n}回目の結果` : `Turn ${n}`
    $('#rLeft').textContent = st && st.coins > 0 ? (L === 'ja' ? `のこり ${st.coins}回` : `${st.coins} left`) : (L === 'ja' ? 'これで最後' : 'Last one')
    $('#bAgain').textContent = st && st.coins > 0 ? u.next : u.toEnd
    show('vResult'); requestAnimationFrame(fitCard)
    if (!relang) prepOne(p)
  }
  $('#bAgain').onclick = () => {
    sfx('place', { vol: 0.4 }); busy = false; cur = null
    if (!st) return
    if (st.coins <= 0) { say('out'); return endSeq() }
    show('vPlay'); say('hi'); placeFinger('knob')
  }
  $('#bBack').onclick = () => $('#bHome').onclick()

  // ---- 結果 ----
  function endSeq() { show('vEnd'); renderEnd(); prepShare(); sfx('j0', { vol: 0.4 }) }
  function renderEnd() {
    if (!st) return
    const u = U(), b = G.bestOf(st.got)
    $('#eT').textContent = u.endTitle
    const nNew = new Set(st.got.map(g => g.id)).size
    $('#eSum').textContent = L === 'ja' ? `${st.got.length}回まわして、${nNew}人に会った。` : `${st.got.length} turns, ${nNew} different folks.`
    const be = $('#best'); be.innerHTML = ''
    if (b) {
      const x = P[b.id], ph = document.createElement('div'); ph.className = 'ph'; ph.style.backgroundImage = `url(${img(x.id)})`
      const tx = document.createElement('div'); tx.className = 'tx'; tx.innerHTML = '<s></s><b></b><span></span>'
      const s = tx.querySelector('s'); s.textContent = rk(b.k); s.className = 'rkc-' + b.k
      tx.querySelector('b').textContent = nm(x); tx.querySelector('span').textContent = L === 'ja' ? x.d : x.de
      be.append(ph, tx)
    }
    const th = $('#thumbs'); th.innerHTML = ''
    for (const g of st.got) { const i = document.createElement('i'); i.style.backgroundImage = `url(${img(g.id)})`; const t = document.createElement('b'); t.textContent = rk(g.k); t.className = 'rkc-' + g.k; i.appendChild(t); th.appendChild(i) }
  }
  // 「本日の当たり」を1枚の画像にする（1080x1350）。押した瞬間に共有画面を開けるよう、結果を出した時に先に作っておく（iPhone は押した直後でないと共有できない）
  const SITE = 'https://tom3games.com/play/ippanjin-gacha/'
  let shareBlob = null, shareP = null
  const RKC = { c: '#6b5a4a', b: '#2f6fb0', a: '#b8860b', s: '#c8281e' }
  const loadImg = src => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src })
  function cover(ctx, im, x, y, w, h, fy) { if (!im) { ctx.fillStyle = '#ccc'; ctx.fillRect(x, y, w, h); return } const r = Math.max(w / im.width, h / im.height), sw = w / r, sh = h / r; ctx.drawImage(im, (im.width - sw) / 2, Math.max(0, (im.height - sh) * (fy == null ? 0.3 : fy)), sw, sh, x, y, w, h) }
  // 英語は単語で折り返す。後ろを見る正規表現（後読み）は iOS 15 の Safari で構文エラーになり、ゲーム全体が起動しなかった（2026-12-03）。使わない
  function wrap(ctx, t, x, y, maxW, lh, maxL) { const out = []; let line = ''; const parts = L === 'en' ? t.replace(/ /g, ' \u0000').replace(/\u0000$/, '').split('\u0000') : [...t]; for (const ch of parts) { if (ctx.measureText(line + ch).width > maxW && line) { out.push(line.trimEnd()); line = ch.trimStart() } else line += ch } if (line) out.push(line); out.slice(0, maxL).forEach((l, i) => ctx.fillText(i === maxL - 1 && out.length > maxL ? l.slice(0, -1) + '…' : l, x, y + i * lh)); return Math.min(out.length, maxL) }
  async function makeShare() {
    const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d')
    try { await Promise.all(['900 40px "Zen Kaku Gothic New"', '400 40px "Zen Antique"'].map(f => document.fonts.load(f))) } catch (e) {}
    const b = G.bestOf(st.got), ims = await Promise.all([loadImg('img/bg.webp'), ...st.got.map(g => loadImg(img(g.id)))])
    cover(c, ims[0], 0, 0, W, H, 0.4); c.fillStyle = 'rgba(30,16,6,.55)'; c.fillRect(0, 0, W, H)
    // 台紙の黄色い頭
    c.save(); c.translate(W / 2, 112); c.rotate(-0.015); c.fillStyle = '#f7e27a'; c.fillRect(-470, -78, 940, 156); c.strokeStyle = '#c8281e'; c.lineWidth = 8; c.strokeRect(-470, -78, 940, 156)
    c.fillStyle = '#c8281e'; c.font = '400 92px "Zen Antique"'; c.textAlign = 'center'; c.textBaseline = 'middle'
    const t1 = U().t1 + (L === 'en' ? ' ' : ''), t2 = U().t2; const w1 = c.measureText(t1).width, w2 = c.measureText(t2).width; c.textAlign = 'left'; c.fillText(t1, -(w1 + w2) / 2, 2); c.fillStyle = '#2b1d12'; c.fillText(t2, -(w1 + w2) / 2 + w1, 2); c.restore()
    // 一番の当たり
    const x = P[b.id], px = 60, py = 236, pw = 400, ph = 534
    c.fillStyle = '#fffdf5'; c.fillRect(px - 10, py - 10, W - 2 * px + 20, ph + 20)
    cover(c, ims[1 + st.got.indexOf(b)], px, py, pw, ph)
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'
    c.font = '400 50px "Zen Antique"'; const bw = c.measureText(rk(b.k)).width + 32; c.fillStyle = RKC[b.k]; c.fillRect(px + pw + 30, py + 30, bw, 68); c.fillStyle = '#fff'; c.fillText(rk(b.k), px + pw + 46, py + 82)
    c.fillStyle = '#6b5040'; c.font = '900 28px "Zen Kaku Gothic New"'; c.fillText(U().endTitle, px + pw + 30, py + 24)
    c.fillStyle = '#2b1d12'; c.font = '900 46px "Zen Kaku Gothic New"'; const nl = wrap(c, nm(x), px + pw + 30, py + 170, W - px - pw - 90, 56, 3)
    c.fillStyle = '#4a3626'; c.font = '700 32px "Zen Kaku Gothic New"'; wrap(c, L === 'ja' ? x.d : x.de, px + pw + 30, py + 170 + nl * 56 + 20, W - px - pw - 90, 46, 6)
    // 10枚
    const gw = 180, gh = 226, gx = (W - gw * 5 - 24 * 4) / 2, gy = 816
    st.got.forEach((g, i) => { const X = gx + (i % 5) * (gw + 24), Y = gy + Math.floor(i / 5) * (gh + 20); c.fillStyle = '#fff'; c.fillRect(X - 5, Y - 5, gw + 10, gh + 10); cover(c, ims[1 + i], X, Y, gw, gh); c.font = '400 26px "Zen Antique"'; const tw = c.measureText(rk(g.k)).width + 16; c.fillStyle = RKC[g.k]; c.fillRect(X, Y + gh - 38, tw, 38); c.fillStyle = '#fff'; c.fillText(rk(g.k), X + 8, Y + gh - 10) })
    c.fillStyle = '#f6ecd2'; c.font = '700 26px "Zen Kaku Gothic New"'; c.textAlign = 'center'; c.fillText('tom3games.com/play/ippanjin-gacha', W / 2, H - 26)
    return new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.9))
  }
  // 1回ごとの結果を1枚の画像にする（1080x1350）。結果画面を出した時に先に作る
  async function makeOne(p) {
    const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d')
    try { await Promise.all(['900 40px "Zen Kaku Gothic New"', '400 40px "Zen Antique"'].map(f => document.fonts.load(f))) } catch (e) {}
    const x = P[p.id], [bg, ph] = await Promise.all([loadImg('img/bg.webp'), loadImg(img(p.id))])
    cover(c, bg, 0, 0, W, H, 0.4); c.fillStyle = 'rgba(30,16,6,.55)'; c.fillRect(0, 0, W, H)
    c.save(); c.translate(W / 2, 96); c.rotate(-0.015); c.fillStyle = '#f7e27a'; c.fillRect(-440, -62, 880, 124); c.strokeStyle = '#c8281e'; c.lineWidth = 7; c.strokeRect(-440, -62, 880, 124)
    c.font = '400 76px "Zen Antique"'; c.textBaseline = 'middle'; const t1 = U().t1 + (L === 'en' ? ' ' : ''), t2 = U().t2, w1 = c.measureText(t1).width, w2 = c.measureText(t2).width
    c.fillStyle = '#c8281e'; c.fillText(t1, -(w1 + w2) / 2, 2); c.fillStyle = '#2b1d12'; c.fillText(t2, -(w1 + w2) / 2 + w1, 2); c.restore()
    const cw = 640, ch = 853, cx = (W - cw) / 2, cy = 196
    c.fillStyle = '#fffdf5'; c.fillRect(cx - 16, cy - 16, cw + 32, ch + 300)
    cover(c, ph, cx, cy, cw, ch)
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'
    c.font = '400 50px "Zen Antique"'; const bw = c.measureText(rk(p.k)).width + 32; c.fillStyle = RKC[p.k]; c.fillRect(cx + 16, cy + 16, bw, 68); c.fillStyle = '#fff'; c.fillText(rk(p.k), cx + 32, cy + 68)
    c.fillStyle = '#2b1d12'; c.font = '900 46px "Zen Kaku Gothic New"'; const nl = wrap(c, nm(x), cx, cy + ch + 64, cw, 54, 2)
    c.fillStyle = '#4a3626'; c.font = '700 32px "Zen Kaku Gothic New"'; wrap(c, L === 'ja' ? x.d : x.de, cx, cy + ch + 64 + nl * 54 + 10, cw, 44, 3)
    c.fillStyle = '#f6ecd2'; c.font = '700 26px "Zen Kaku Gothic New"'; c.textAlign = 'center'; c.fillText('tom3games.com/play/ippanjin-gacha', W / 2, H - 22)
    return new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.9))
  }
  function prepOne(p) { oneBlob = null; const want = p; oneP = makeOne(p).then(bl => { if (lastRes && lastRes.p === want) oneBlob = bl; return bl }).catch(() => null) }
  $('#bPostOne').onclick = async () => {
    if (!lastRes) return
    const p = lastRes.p, u = U(), text = fill(u.share, { r: rk(p.k), n: nm(P[p.id]) }), blob = oneBlob || await oneP
    if (blob) {
      try { const f = new File([blob], 'ippanjin-gacha.jpg', { type: 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: text + ' ' + SITE }); return } } catch (e) { if (e && e.name === 'AbortError') return }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ippanjin-gacha.jpg'; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500); toast(u.saved)
    }
    window.open('https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(SITE), '_blank', 'noopener')
  }
  window.__igOne = () => oneP
  function prepShare() { shareBlob = null; const run = st; shareP = makeShare().then(bl => { if (st === run) shareBlob = bl; return bl }).catch(() => null) }
  function shareText() { const b = st && G.bestOf(st.got), u = U(); return b ? fill(u.share, { r: rk(b.k), n: nm(P[b.id]) }) : u.shareNone }
  function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(e._t); e._t = setTimeout(() => { e.hidden = true }, 3200) }
  $('#bPost').onclick = async () => {
    const text = shareText(), blob = shareBlob || await shareP
    if (blob) {
      try { const f = new File([blob], 'ippanjin-gacha.jpg', { type: 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: text + ' ' + SITE }); return } } catch (e) { if (e && e.name === 'AbortError') return }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ippanjin-gacha.jpg'; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500); toast(U().saved)
    }
    window.open('https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(SITE), '_blank', 'noopener')
  }
  window.__igShare = () => shareP

  // ---- 図鑑 ----
  let zFrom = 'vTitle'
  function renderZukan() {
    const g = $('#zGrid'); g.innerHTML = ''
    for (const x of D.PEOPLE) {
      const n = save.own[x.id] || 0, c = document.createElement('button'); c.type = 'button'; c.className = 'zc' + (n ? '' : ' no')
      const s = document.createElement('s'); s.textContent = rk(x.r); s.className = n ? 'rkc-' + x.r : ''; c.appendChild(s)
      if (n) { c.style.backgroundImage = `url(${img(x.id)})`; const e = document.createElement('em'); e.textContent = '×' + n; c.appendChild(e); c.setAttribute('aria-label', nm(x)); c.onclick = () => showCard({ id: x.id, k: x.r }, false, true) }
      else c.setAttribute('aria-label', U().locked)
      g.appendChild(c)
    }
    $('#zCount').textContent = fill(U().got, { a: D.PEOPLE.length, b: D.PEOPLE.filter(x => save.own[x.id]).length })
  }
  $('#bZukan').onclick = () => { zFrom = 'vTitle'; sfx('place', { vol: 0.5 }); show('vZukan'); renderZukan() }
  $('#bZukan2').onclick = () => { zFrom = 'vEnd'; sfx('place', { vol: 0.5 }); show('vZukan'); renderZukan() }
  $('#bZBack').onclick = () => show(zFrom)

  // 遊んでいる途中でタイトルへ戻る（回した後でも戻れるように・2026-12-03 本人「回した後戻られへん」）
  $('#bHome').onclick = () => {
    st = null; cur = null; busy = false; turn = null
    for (const id of ['#capOv', '#cardOv', '#atari']) $(id).hidden = true; lastRes = null
    $('#outCap').hidden = true; $('#finger').hidden = true; $('.dome').classList.remove('shake')
    sfx('place', { vol: 0.4 }); show('vTitle')
  }
  $('#bStart').onclick = start
  $('#bRetry').onclick = start
  $('#bHow').onclick = () => { $('#how').hidden = false }
  $('#howBtn').onclick = () => { $('#how').hidden = true }
  // 風鈴はときどき
  setInterval(() => { if (Snd.ctx && !Snd.muted && !document.hidden && Math.random() < 0.35) sfx('furin', { vol: 0.18 }) }, 9000)

  // 検証用の窓口
  window.ig = {
    get st() { return st }, get own() { return save.own }, get busy() { return busy }, D, G, played,
    fast(on) { window.__igFast = !!on },
    get cur() { return cur }, get lastRes() { return lastRes },
    knobXY() { const r = knob.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, R: r.width / 2 } },
    capXY() { const e = $('#outCap'); if (e.hidden) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } },
    bigXY() { const r = $('#bigCap').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } },
    reset() { save.own = {}; store() },
    showCard(id) { const x = D.PEOPLE.find(q => q.id === id); showResult({ k: x.r, id }, true, true); fitCard() },   // 検査用
  }

  applyLang(); show('vTitle')
  // 読み込み: 背景と表紙の3枚が揃ったら消す（遅い回線でも12秒で消す）
  const hide = () => { const l = $('#loading'); if (!l || l.dataset.off) return; l.dataset.off = 1; l.style.opacity = 0; setTimeout(() => { l.style.display = 'none' }, 360); placeTitle(); window.__igReady = true }
  const need = ['img/bg.webp', ...FAN.map(img)]; let done = 0
  for (const s of need) { const im = new Image(); im.onload = im.onerror = () => { done++; $('#loadBar i').style.width = (done / need.length * 100) + '%'; if (done === need.length) (document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).then(hide) }; im.src = s }
  setTimeout(hide, 12000)
  // 残りの写真は裏で読む
  setTimeout(() => { for (const x of D.PEOPLE) { const im = new Image(); im.src = img(x.id) } }, 1500)
})()
