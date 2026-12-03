// 一般人ガチャ: くじの中身（画面に依らない。node でも動く・globalThis.IG）
;(function (root) {
  const D = root.IG_DATA
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
  const RANK = Object.fromEntries(D.RARS.map((p, i) => [p.k, i]))
  const BY = Object.fromEntries(D.RARS.map(p => [p.k, D.PEOPLE.filter(x => x.r === p.k)]))
  // 等級を割合で決めて、その等級の人を同じ確率で1人
  function prize(r) {
    let x = r() * 100, p = D.RARS.find(q => (x -= q.p) < 0) || D.RARS[0]
    const list = BY[p.k]; return { k: p.k, id: list[Math.floor(r() * list.length)].id }
  }
  // 台紙のくじは、並べた時点で中身が決まっている（本物の当てくじと同じ）
  function newRound(seed) {
    const r = rng(seed || 1)
    return { r, coins: D.COINS, got: [], board: Array.from({ length: D.SLIPS }, () => ({ used: false, prize: prize(r) })) }
  }
  function draw(st, i) {
    if (st.coins <= 0) return null
    const s = st.board[i]; if (!s || s.used) return null
    s.used = true; st.coins--; st.got.push(s.prize); return s.prize
  }
  // 持っている人 { id: 回数 }
  function add(own, b) { const isNew = !own[b.id]; own[b.id] = (own[b.id] || 0) + 1; return isNew }
  function bestOf(list) { return list.slice().sort((a, b) => RANK[b.k] - RANK[a.k])[0] || null }
  root.IG = { RANK, BY, rng, prize, newRound, draw, add, bestOf }
})(typeof window !== 'undefined' ? window : globalThis)
