import './mute-auto.mjs'
// SNS 用の画像 og.png（1200x630）: 駄菓子屋の店先に、めくった当てくじと「早弁の田中くん」のカード、右に題名
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
const ROOT = import.meta.dirname, PORT = 6381
const sv = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) } })
await new Promise(r => setTimeout(r, 600))
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } })
await p.goto(`http://localhost:${PORT}/`); await p.waitForFunction(() => window.__igReady)
await p.evaluate(() => {
  document.body.innerHTML = `
  <div style="position:fixed;inset:0;background:#4a2e1a url(img/bg.webp) center 38%/cover"></div>
  <div style="position:fixed;inset:0;background:linear-gradient(90deg,rgba(30,16,6,.25),rgba(30,16,6,.55))"></div>
  <div style="position:fixed;left:70px;top:58px;width:200px;height:280px;background:#f4a6b8;transform:rotate(-8deg);box-shadow:0 8px 18px rgba(0,0,0,.4);clip-path:polygon(0 0,100% 0,100% 100%,0 100%)"></div>
  <div style="position:fixed;left:60px;top:70px;width:200px;height:280px;background:#fffdf3;transform:rotate(-6deg);display:flex;align-items:center;justify-content:center;box-shadow:0 8px 18px rgba(0,0,0,.4)"><b style="font-family:'Zen Antique',serif;font-size:92px;color:#c8281e;border:6px solid #c8281e;padding:0 14px 8px;border-radius:8px;transform:rotate(-8deg)">3等</b></div>
  <div class="card c" style="position:fixed;left:250px;top:28px;width:330px;transform:rotate(3deg);animation:none">
    <div class="ph" style="background-image:url(img/c01.webp);max-height:none"><span class="rk">3等</span></div>
    <h3>早弁の田中くん</h3><p>早弁をするが食べるのが遅すぎて、食べ終わる頃には授業が終わっている。</p></div>
  <div style="position:fixed;right:30px;top:120px;width:560px;background:#f7e27a;border:4px solid #c8281e;outline:3px solid #f7e27a;padding:18px 20px 22px;text-align:center;transform:rotate(-2deg);box-shadow:0 10px 22px rgba(0,0,0,.4)">
    <small style="display:inline-block;font-weight:900;font-size:22px;color:#fff;background:#c8281e;padding:3px 16px;letter-spacing:.15em">駄菓子屋の当てくじ</small>
    <div style="font-family:'Zen Antique',serif;font-size:80px;line-height:1.1;color:#c8281e;margin-top:8px;white-space:nowrap">一般人<span style="color:#2b1d12">ガチャ</span></div>
    <div style="font-weight:900;font-size:25px;color:#2b1d12;margin-top:8px">めくると、そのへんの人が出てくる</div></div>`
})
await p.waitForTimeout(800)
await p.screenshot({ path: ROOT + '/og.png' })
await b.close(); sv.kill()
console.log('og.png')
