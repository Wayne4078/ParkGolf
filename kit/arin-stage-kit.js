/* arin-stage-kit.js — 아린플레이 공용 판 흐름 부품 v0.1 (2026-11-28)
   기준: 대표 11/28 기준 영상(Goods Sort 4판 녹화) — 기획 문서 https://claude.ai/artifact/Ggvoc4YYq6kKKx6Za5s5Ev
   게임이 부르는 것:
     const kit = ArinStageKit.mount({ root, level, coins, currency:{name:'별'}, sounds:{...} });
     kit.match(x, y, n)          // 맞춘 자리(화면 좌표)와 개수 → 번쩍·칭찬·별 날아가기·숫자·콤보
     kit.progress(0..1)          // 75%·90% 넘을 때 배지
     await kit.clear()           // 판 끝: 빛 폭발 → 잠깐 무음 → 팡파르 제목(누르면 건너뜀)
     await kit.result({earned, chest:[now,total], multiplier:true, onAd})  // 결과 → 'ad' | 'plain'
   그림은 전부 코드로 그림(유료 그림 0). 소리는 공용 소리 창고 「대표고름_UI」 + 팡파르는 합성. */
(function () {
  const PRAISE = {
    low: [['좋아요!', 'orange'], ['오!', 'sky'], ['잘했어요!', 'pink']],
    mid: [['멋져요!', 'pink'], ['브라보!', 'orange'], ['아름다워요!', 'purple']],
    high: [['완벽해요!', 'green'], ['대단해요!', 'red'], ['믿을 수 없어요!', 'purple']]
  };
  const css = `
  @font-face{font-family:'ArinTitle';src:url('__FONT__') format('woff2');font-display:block}
  .ask{position:absolute;inset:0;pointer-events:none;font-family:'ArinTitle','Jua',system-ui,sans-serif;z-index:20;overflow:hidden}
  .ask *{box-sizing:border-box}
  .ask-hud{position:absolute;left:0;right:0;top:0;height:96px;display:flex;align-items:center;gap:10px;padding:10px 14px;background:linear-gradient(#a8452f,#8c3622);box-shadow:0 3px 0 #6b2817;pointer-events:auto}
  .ask-chip{background:#6b2817;border-radius:14px;color:#fff;font-size:22px;padding:8px 14px;box-shadow:inset 0 2px 0 rgba(0,0,0,.25)}
  .ask-cnt{margin-left:auto;display:flex;align-items:center;gap:8px;position:relative}
  .ask-ico{width:40px;height:40px;position:relative}
  .ask-ico svg{width:100%;height:100%;overflow:visible}
  .ask-ring{position:absolute;inset:-10px;border-radius:50%;border:4px solid #ff9a2e;opacity:0}
  .ask-combo{position:absolute;left:50%;top:70px;transform:translateX(-50%);width:200px;height:22px;border-radius:12px;background:#4a1a0e;overflow:hidden;box-shadow:0 0 0 3px #6b2817}
  .ask-combo i{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(#7dff6a,#2fc12a)}
  .ask-combo b{position:absolute;inset:0;text-align:center;color:#fff;font-size:16px;line-height:22px;text-shadow:0 1px 0 #1d5a12}
  .ask-praise{position:absolute;transform:translate(-50%,-50%);white-space:nowrap}
  .fx{position:relative;display:inline-block;line-height:1;letter-spacing:-.04em}
  .fx>b{display:block;font-weight:400}
  .fx>b+b{position:absolute;left:0;top:0}
  .fx .o{-webkit-text-stroke:var(--ow) #fff;paint-order:stroke fill;color:#fff;filter:drop-shadow(0 2px 0 rgba(60,20,40,.35))}
  .fx .i{-webkit-text-stroke:var(--iw) var(--ic);paint-order:stroke fill;color:var(--ic)}
  .fx .g{color:transparent;-webkit-background-clip:text;background-clip:text;background-image:linear-gradient(180deg,var(--g1) 8%,var(--g2) 52%,var(--g3) 92%)}
  .fx .h{color:transparent;-webkit-background-clip:text;background-clip:text;background-image:linear-gradient(180deg,rgba(255,255,255,.85) 0 28%,rgba(255,255,255,0) 30%)}
  .ask-spark{position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;pointer-events:none}
  .ask-spark svg{width:100%;height:100%;display:block}
  .ask-shine{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none}
  .ask-shine i{position:absolute;top:-20%;bottom:-20%;width:38%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55) 45%,rgba(255,255,255,.85) 50%,rgba(255,255,255,.55) 55%,transparent);transform:skewX(-18deg)}
  .ask-flash{position:absolute;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;background:radial-gradient(#fff 0 35%,rgba(255,255,255,.6) 50%,rgba(255,255,255,0) 70%)}
  .ask-ringw{position:absolute;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;border:5px solid #fff;box-shadow:0 0 14px #fff8c0}
  .ask-star{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px}
  .ask-trail{position:absolute;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#fff6c8;box-shadow:0 0 8px #ffe07a}
  .ask-badge{position:absolute;top:104px;right:12px;display:flex;align-items:center;gap:8px;background:#5a2414;color:#fff;border-radius:40px;padding:6px 14px 6px 6px;font-size:18px;transform-origin:right center}
  .ask-badge .d{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#ffb000 var(--p),#3a1208 0);font-size:16px}
  .ask-badge .d s{width:40px;height:40px;border-radius:50%;background:#ff8a00;display:grid;place-items:center;text-decoration:none;color:#fff}
  .ask-full{position:absolute;inset:0;pointer-events:auto}
  .ask-stage{background:radial-gradient(circle at 50% 35%,#3a1d4f,#140a22 70%);display:grid;place-items:center}
  .ask-flags{position:absolute;left:0;right:0;top:0;height:70px}
  .ask-title{position:relative;display:flex;flex-direction:column;align-items:center}
  .ask-plate{position:relative;padding:4px 18px 10px;border-radius:22px;background:radial-gradient(120% 90% at 50% 20%,#e8404a,#9c1c28 70%);box-shadow:inset 0 -6px 0 rgba(0,0,0,.2),inset 0 3px 0 rgba(255,255,255,.3),0 0 0 4px #ffe066,0 0 0 6px #c88a10,0 0 0 8px #7a4a06,0 10px 18px rgba(0,0,0,.45)}
  .ask-plate .l{display:inline-block}
  .ask-t1{margin-bottom:-2px;z-index:2}
  .ask-rib{position:relative;z-index:3;margin-top:-10px;padding:4px 26px 6px;background:linear-gradient(#ff5a64,#c8202e);clip-path:polygon(0 0,100% 0,94% 50%,100% 100%,0 100%,6% 50%);box-shadow:inset 0 3px 0 rgba(255,255,255,.35)}
  .ask-t3{position:relative;z-index:4;margin-top:-4px}
  .ask-burst{position:absolute;left:50%;top:50%;width:900px;height:900px;margin:-450px 0 0 -450px;border-radius:50%;background:repeating-conic-gradient(rgba(255,214,90,.16) 0 9deg,transparent 9deg 18deg);opacity:0}
  .ask-skip{position:absolute;bottom:28px;left:0;right:0;text-align:center;color:rgba(255,255,255,.55);font-size:18px}
  .ask-res{background:linear-gradient(#3d5bd6,#22328f);color:#fff;display:flex;flex-direction:column;align-items:center;padding:110px 20px 30px}
  .ask-res h2{margin:6px 0 0;font-weight:400}
  .ask-tops{position:absolute;top:22px;left:16px;right:16px;display:flex;justify-content:space-between}
  .ask-chest{width:190px;height:170px;margin:26px 0 8px}
  .ask-bar{width:240px;height:30px;border-radius:16px;background:#141c55;box-shadow:0 0 0 4px #fff;position:relative;overflow:hidden}
  .ask-bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#8dff70,#25b52a);transition:width .6s cubic-bezier(.2,1.4,.4,1)}
  .ask-bar b{position:absolute;inset:0;text-align:center;font-size:20px;line-height:30px;font-weight:400}
  .ask-mul{position:relative;display:flex;gap:4px;margin:34px 0 0}
  .ask-mul span{width:64px;height:48px;border-radius:10px;display:grid;place-items:center;font-size:26px;color:#fff;-webkit-text-stroke:5px rgba(0,0,0,.25);paint-order:stroke fill}
  .ask-arrow{position:absolute;top:52px;width:0;height:0;border-left:16px solid transparent;border-right:16px solid transparent;border-bottom:24px solid #ffe14a;margin-left:-16px;filter:drop-shadow(0 3px 0 #9a6b00)}
  .ask-btns{display:flex;gap:14px;margin-top:52px;width:100%;max-width:460px}
  .ask-btn{position:relative;flex:1;min-height:84px;border:0;border-radius:20px;font:inherit;font-size:25px;color:#fff;cursor:pointer;box-shadow:0 7px 0 rgba(0,0,0,.3);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;-webkit-text-stroke:5px rgba(0,0,0,.22);paint-order:stroke fill}
  .ask-btn small{font-size:20px}
  .ask-btn:active{transform:translateY(5px);box-shadow:0 2px 0 rgba(0,0,0,.3)}
  .ask-btn.ad{background:linear-gradient(#36c8ff,#1287d8)}
  .ask-btn.plain{background:linear-gradient(#8de045,#3aa81d)}
  .ask-tag{position:absolute;left:-6px;top:-12px;background:#fff;color:#1287d8;font-size:15px;padding:2px 8px;border-radius:8px;-webkit-text-stroke:0;transform:rotate(-12deg)}
  .ask-adfake{position:absolute;inset:0;background:#000c;display:grid;place-items:center;color:#fff;font-size:26px}
  .ask-wipe{position:absolute;inset:0;background:#c8323a;pointer-events:auto;display:grid;place-items:center}
  `;
  const STAR = '<svg viewBox="-20 -20 40 40"><path d="M0-18 5.3-6.2 18-5.6 8.1 2.6 11.6 15 0 8 -11.6 15 -8.1 2.6 -18 -5.6 -5.3 -6.2Z" fill="#ffc21a" stroke="#d27a00" stroke-width="2.5" stroke-linejoin="round"/><path d="M0-12 3.4-4 11.5-3.6 5 1.6" fill="none" stroke="#fff6b0" stroke-width="3" stroke-linecap="round" opacity=".9"/></svg>';
  const CHEST = '<svg viewBox="0 0 190 170"><ellipse cx="95" cy="156" rx="78" ry="12" fill="rgba(0,0,0,.25)"/><g id="lid"><path d="M22 70 Q95 6 168 70 Z" fill="#7b3fd0"/><path d="M22 70 Q95 6 168 70" fill="none" stroke="#ffcf3a" stroke-width="10"/><path d="M95 22 V70" stroke="#ffcf3a" stroke-width="12"/></g><rect x="22" y="70" width="146" height="80" rx="10" fill="#d64a5c"/><rect x="22" y="70" width="146" height="18" fill="#a8304a"/><rect x="85" y="70" width="20" height="80" fill="#ffcf3a"/><rect x="22" y="70" width="146" height="80" rx="10" fill="none" stroke="#ffcf3a" stroke-width="8"/><circle cx="95" cy="104" r="20" fill="#ffe36a" stroke="#c08a10" stroke-width="5"/><path d="M95 92 98.5 100 107 100.5 100.4 105.8 102.6 114 95 109.4 87.4 114 89.6 105.8 83 100.5 91.5 100Z" fill="#fff4b0"/></svg>';

  const ease = 'cubic-bezier(.2,1.5,.4,1)';
  // 게임 글자: 흰 바깥 테두리 + 진한 안쪽 테두리 + 위아래 그라데이션 + 윗부분 광택
  function fx(t, size, c, o = {}) { const ow = o.ow || Math.max(3, Math.round(size * .15)), iw = o.iw || Math.max(2, Math.round(size * .075)); const esc = String(t).replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])); return `<span class="fx" style="font-size:${size}px;--ow:${ow}px;--iw:${iw}px;--ic:${c[3]};--g1:${c[0]};--g2:${c[1]};--g3:${c[2]}"><b class="o">${esc}</b><b class="i">${esc}</b><b class="g">${esc}</b><b class="h">${esc}</b></span>`; }
  const PAL = { pink: ['#ffd1e6', '#ff5aa5', '#e0207a', '#9c0f55'], orange: ['#fff0a0', '#ffb000', '#ff7a00', '#a33f00'], sky: ['#d8f6ff', '#3ec8ff', '#1488e8', '#0a4a9c'], purple: ['#efe0ff', '#a77bff', '#7a3df0', '#40138f'], green: ['#e4ffc8', '#5ee04a', '#20a83a', '#0d5a1e'], red: ['#ffe0c8', '#ff6a4a', '#e8283a', '#8a0c18'], gold: ['#fffbd0', '#ffe14a', '#ffb000', '#6a2a00'], white: ['#ffffff', '#f2f8ff', '#bfe2ff', '#1f3fb0'] };
  const SPARK = c => `<svg viewBox="-10 -10 20 20"><path d="M0-10Q1.2-1.2 10 0Q1.2 1.2 0 10Q-1.2 1.2-10 0Q-1.2-1.2 0-10Z" fill="${c}"/><circle r="2.2" fill="#fff"/></svg>`;
  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  const wait = ms => new Promise(r => setTimeout(r, ms));

  function mount(o) {
    if (!document.getElementById('ask-css')) { const s = el('style'); s.id = 'ask-css'; s.textContent = css.replace('__FONT__', o.fontUrl || 'f/Jalnan.woff2'); document.head.appendChild(s); }
    const root = o.root, lay = el('div', 'ask'); root.appendChild(lay);
    const st = { level: o.level || 1, coins: o.coins || 0, combo: 0, last: 0, praiseLast: '', badges: {}, chest: o.chest || [0, 5] };
    // 소리
    let ac = null; const buf = {};
    const ctx = () => o.ctx ? o.ctx() : (ac = ac || new (window.AudioContext || window.webkitAudioContext)()); const OUT = c => (o.out && o.out()) || c.destination; /* 오늘의 파크골프 v89: 게임 소리판·효과음 끄기 따름 */
    async function load(k, url) { try { const r = await fetch(url); buf[k] = await (ctx() || new OfflineAudioContext(1, 1, 44100)).decodeAudioData(await r.arrayBuffer()); } catch (e) { } }
    Object.entries(o.sounds || {}).forEach(([k, u]) => load(k, u));
    function play(k, rate = 1, vol = .8, at = 0) { const b = buf[k]; if (!b || !ac) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(OUT(ac)); s.start(ac.currentTime + at); }
    function tone(f, t, d, type = 'sawtooth', v = .12) { const c = ctx(); if (!c) return; const os = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; os.type = type; os.frequency.value = f; g.gain.setValueAtTime(0, c.currentTime + t); g.gain.linearRampToValueAtTime(v, c.currentTime + t + .03); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + t + d); os.connect(lp).connect(g).connect(OUT(c)); os.start(c.currentTime + t); os.stop(c.currentTime + t + d + .05); }
    function fanfare() { const n = [523, 659, 784, 1047]; n.forEach((f, i) => { tone(f, i * .12, .35); tone(f / 2, i * .12, .35, 'square', .05); }); [784, 988, 1175, 1568].forEach(f => tone(f, .55, 1.1, 'sawtooth', .07)); tone(1047, .55, 1.2, 'triangle', .14); }
    function boom() { const c = ctx(); if (!c) return; const len = c.sampleRate * .6, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); const s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; s.buffer = b; g.gain.value = .5; s.connect(lp).connect(g).connect(OUT(c)); s.start(); tone(1568, 0, .5, 'triangle', .1); tone(2093, .06, .6, 'triangle', .08); }
    root.addEventListener('pointerdown', () => { try { const c = ctx(); c && c.resume(); } catch (e) { } }, { capture: true });

    // 위 막대
    const hud = el('div', 'ask-hud', `<div class="ask-chip" data-lv>${st.level}판</div><div class="ask-cnt"><div class="ask-ico">${STAR}<div class="ask-ring"></div></div><div class="ask-chip" data-n style="min-width:76px;text-align:center">${st.coins}</div></div><div class="ask-combo"><i></i><b>콤보 0</b></div>`);
    lay.appendChild(hud);
    const nEl = hud.querySelector('[data-n]'), ico = hud.querySelector('.ask-ico'), ring = hud.querySelector('.ask-ring'), cbar = hud.querySelector('.ask-combo i'), ctext = hud.querySelector('.ask-combo b');
    const COMBO_MS = o.comboMs || 3500;
    (function comboTick() { const left = Math.max(0, 1 - (performance.now() - st.last) / COMBO_MS); if (left === 0 && st.combo) { st.combo = 0; ctext.textContent = '콤보 0'; } cbar.style.width = (st.combo ? left * 100 : 0) + '%'; requestAnimationFrame(comboTick); })();
    function rel(x, y) { const r = root.getBoundingClientRect(); return [x - r.left, y - r.top]; }
    function target() { const r = root.getBoundingClientRect(), a = ico.getBoundingClientRect(); return [a.left - r.left + a.width / 2, a.top - r.top + a.height / 2]; }
    function bump(v) { st.coins += v; nEl.textContent = st.coins; ico.animate([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 260, easing: ease }); ring.animate([{ opacity: .9, transform: 'scale(.6)' }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 420 }); }

    function praise(x, y) {
      const tier = st.combo >= 6 ? 'high' : st.combo >= 3 ? 'mid' : 'low';
      const pool = PRAISE[tier].filter(p => p[0] !== st.praiseLast); const [w, c] = pool[Math.floor(Math.random() * pool.length)]; st.praiseLast = w;
      const p = el('div', 'ask-praise', fx(w, tier === 'high' ? 32 : 28, PAL[c])); p.style.rotate = (Math.random() * 8 - 4) + 'deg';
      const W = root.clientWidth; p.style.left = Math.min(Math.max(x, 130), W - 130) + 'px'; p.style.top = Math.max(y - 56, 140) + 'px'; lay.appendChild(p);
      const px0 = parseFloat(p.style.left), py0 = parseFloat(p.style.top), sc = PAL[c][1];
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .55, d = 46 + Math.random() * 26, k = el('div', 'ask-spark', SPARK(i % 2 ? '#fff6b0' : sc)); k.style.left = px0 + 'px'; k.style.top = py0 + 'px'; lay.appendChild(k); k.animate([{ transform: 'translate(0,0) scale(.2) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(${.7 + Math.random() * .5}) rotate(90deg)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(a) * d * 1.15}px,${Math.sin(a) * d * 1.15 - 10}px) scale(0) rotate(160deg)`, opacity: 0 }], { duration: 620, delay: 60, easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => k.remove(); }
      p.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.18)', opacity: 1, offset: .14 }, { transform: 'translate(-50%,-50%) scale(.96)', opacity: 1, offset: .24 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .32 }, { transform: 'translate(-50%,-62%) scale(1)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-80%) scale(.92)', opacity: 0 }], { duration: 1000, easing: 'ease-out' }).onfinish = () => p.remove();
    }
    function flash(x, y) {
      const a = el('div', 'ask-flash'); a.style.left = x + 'px'; a.style.top = y + 'px'; lay.appendChild(a);
      a.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 420, easing: 'ease-out' }).onfinish = () => a.remove();
      [-46, 0, 46].forEach((dx, i) => { const r = el('div', 'ask-ringw'); r.style.left = x + dx + 'px'; r.style.top = y + 'px'; lay.appendChild(r); r.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 480, delay: i * 40, easing: 'ease-out' }).onfinish = () => r.remove(); });
    }
    function flyStar(x, y, i, n) {
      return new Promise(res => {
        const s = el('div', 'ask-star', STAR); lay.appendChild(s); const [tx, ty] = target();
        const sx = x + (i - (n - 1) / 2) * 34, sy = y - 10, cx = (sx + tx) / 2 + (i - 1) * 60, cy = Math.min(sy, ty) - 60;
        const t0 = performance.now() + 140 + i * 110, D = 560;
        s.style.left = sx + 'px'; s.style.top = sy + 'px'; s.style.transform = 'scale(0)';
        function step(t) {
          const k = Math.min(1, Math.max(0, (t - t0) / D)), e = k * k * (3 - 2 * k), u = 1 - e;
          const px = u * u * sx + 2 * u * e * cx + e * e * tx, py = u * u * sy + 2 * u * e * cy + e * e * ty;
          s.style.left = px + 'px'; s.style.top = py + 'px'; s.style.transform = `scale(${t < t0 ? Math.min(1, (t - t0 + 140) / 140) : 1 - k * .35}) rotate(${k * 300}deg)`;
          if (k > 0 && k < 1 && Math.random() < .7) { const d = el('div', 'ask-trail'); d.style.left = px + 'px'; d.style.top = py + 'px'; lay.appendChild(d); d.animate([{ opacity: .9, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.2)' }], { duration: 380 }).onfinish = () => d.remove(); }
          if (k < 1) requestAnimationFrame(step); else { s.remove(); bump(1); play('tick', 1 + i * .12, .6); res(); }
        }
        requestAnimationFrame(step);
      });
    }
    const api = {
      match(cx, cy, n = 3) {
        const [x, y] = rel(cx, cy), now = performance.now();
        st.combo = now - st.last < COMBO_MS ? st.combo + 1 : 1; st.last = now; ctext.textContent = '콤보 ×' + st.combo;
        hud.querySelector('.ask-combo').animate([{ transform: 'translateX(-50%) scale(1.12)' }, { transform: 'translateX(-50%) scale(1)' }], { duration: 220 });
        play('match', 1, .8); flash(x, y); setTimeout(() => { praise(x, y); play('praise', 1 + Math.min(st.combo, 8) * .04, .55); }, 90);
        return Promise.all(Array.from({ length: n }, (_, i) => flyStar(x, y, i, n)));
      },
      progress(p) {
        [.75, .9].forEach(m => { if (p >= m && !st.badges[m]) { st.badges[m] = 1; const b = el('div', 'ask-badge', `<div class="d" style="--p:${m * 360}deg"><s>${Math.round(m * 100)}%</s></div>거의 다 왔어요`); lay.appendChild(b); play('badge', 1.1, .5); b.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: .2 }, { transform: 'scale(1)', opacity: 1, offset: .3 }, { transform: 'scale(1)', opacity: 1, offset: .85 }, { transform: 'scale(0)', opacity: 0 }], { duration: 1600, easing: ease }).onfinish = () => b.remove(); } });
      },
      async clear(opt = {}) {
        const W = root.clientWidth, H = root.clientHeight;
        // 1. 빛 폭발 + 꽃가루
        boom(); const cv = el('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; lay.appendChild(cv);
        const g = cv.getContext('2d'), cols = ['#ff4f6d', '#ffcf3a', '#3ad1ff', '#7dff6a', '#b06bff', '#fff'];
        const P = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - .5) * W * .6, y: H + 10, vx: (Math.random() - .5) * 7, vy: -(10 + Math.random() * 12), r: Math.random() * 6.28, vr: (Math.random() - .5) * .4, c: cols[Math.floor(Math.random() * 6)], w: 6 + Math.random() * 8 }));
        let alive = true; const t0 = performance.now();
        (function f(t) { g.clearRect(0, 0, W, H); const k = (t - t0) / 1000; if (k < .5) { g.fillStyle = `rgba(255,250,220,${.7 * (1 - k / .5)})`; g.fillRect(0, 0, W, H); } P.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .32; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); g.restore(); }); if (alive && k < 1.6) requestAnimationFrame(f); else cv.remove(); })(t0);
        await wait(700);
        // 2. 잠깐 무음 (0.75초 — 이미 폭발 소리가 줄어드는 구간)
        await wait(450);
        // 3. 팡파르 제목 카드 (누르면 건너뜀, 최대 2.5초)
        const stg = el('div', 'ask-full ask-stage');
        const big = opt.big || '판 깨기', top = opt.top || '오늘도', rib = opt.ribbon || ('★ ' + st.level + '판 ★'), last = opt.last || '성공!';
        const flags = `<svg class="ask-flags" viewBox="0 0 400 70" preserveAspectRatio="none"><path d="M0 0H400V8Q300 34 200 8 100 34 0 8Z" fill="#8e1c24"/>${[30, 90, 150, 210, 270, 330, 390].map((x, i) => `<path d="M${x - 18} 10H${x + 18}V58L${x} 46L${x - 18} 58Z" fill="${['#e8394a', '#ffcf3a', '#3ab0ff'][i % 3]}"/>`).join('')}</svg>`;
        stg.innerHTML = `${flags}<div class="ask-burst"></div><div class="ask-title"><div class="ask-t1">${fx(top, 22, PAL.white)}</div><div class="ask-plate"><div class="ask-shine"><i></i></div>${[...big].map(ch => `<span class="l">${ch === ' ' ? '<span style="display:inline-block;width:12px"></span>' : fx(ch, 46, PAL.gold, { ow: 6, iw: 5 })}</span>`).join('')}</div><div class="ask-rib">${fx(rib, 18, PAL.gold, { ow: 4, iw: 3 })}</div><div class="ask-t3">${fx(last, 50, PAL.white, { ow: 8, iw: 5 })}</div></div><div class="ask-skip">눌러서 넘어가기</div>`;
        lay.appendChild(stg); fanfare();
        stg.querySelector('.ask-burst').animate([{ opacity: 0, transform: 'scale(.4) rotate(0)' }, { opacity: 1, transform: 'scale(1) rotate(40deg)' }], { duration: 2400, easing: 'ease-out', fill: 'forwards' });
        stg.querySelector('.ask-plate').animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .6 }, { transform: 'scale(1)' }], { duration: 420, easing: ease });
        stg.querySelectorAll('.l').forEach((l, i) => l.animate([{ transform: 'translateY(40px) scale(.2)', opacity: 0 }, { transform: 'translateY(-10px) scale(1.2)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: 180 + i * 80, easing: ease, fill: 'backwards' }));
        stg.querySelector('.ask-shine i').animate([{ left: '-60%' }, { left: '130%' }], { duration: 700, delay: 900, easing: 'ease-in-out', iterations: 2, endDelay: 400 }); { const tt = stg.querySelector('.ask-title'), tw = () => { if (!stg.isConnected) return; const k = el('div', 'ask-spark', SPARK(['#fff', '#ffe066', '#9fe6ff'][Math.floor(Math.random() * 3)])); k.style.left = (Math.random() * 110 - 5) + '%'; k.style.top = (Math.random() * 100) + '%'; tt.appendChild(k); k.animate([{ transform: 'scale(0) rotate(0)', opacity: 0 }, { transform: 'scale(1.1) rotate(45deg)', opacity: 1, offset: .4 }, { transform: 'scale(0) rotate(90deg)', opacity: 0 }], { duration: 650 }).onfinish = () => k.remove(); setTimeout(tw, 140); }; setTimeout(tw, 700); }
        stg.querySelector('.ask-rib').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 300, delay: 520, easing: ease, fill: 'backwards' }); stg.querySelector('.ask-t3').animate([{ transform: 'scale(2.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 380, delay: 760, easing: ease, fill: 'backwards' }); stg.querySelector('.ask-t1').animate([{ transform: 'translateY(-30px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 80, easing: ease, fill: 'backwards' });
        await Promise.race([wait(2500), new Promise(r => stg.addEventListener('pointerdown', r, { once: true }))]);
        alive = false;
        await stg.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.85)' }], { duration: 260 }).finished; stg.remove();
      },
      async result(r = {}) {
        const earned = r.earned || 10, [cn, ct] = r.chest || st.chest, mul = r.multiplier !== false;
        const box = el('div', 'ask-full ask-res', `<div class="ask-tops"><div class="ask-chip" style="display:flex;gap:6px;align-items:center"><span style="width:30px;height:30px;display:inline-block">${STAR}</span><b data-c>${st.coins}</b></div></div><h2>${fx(st.level + '판 클리어!', 30, PAL.gold, { ow: 5, iw: 4 })}</h2><div class="ask-chest">${CHEST}</div><div class="ask-bar"><i style="width:${cn / ct * 100}%"></i><b>${cn}/${ct}</b></div>${mul ? `<div class="ask-mul">${[[2, '#e8394a'], [3, '#ffb000'], [5, '#3aa81d'], [3, '#ffb000'], [2, '#e8394a']].map(([m, c]) => `<span style="background:${c}">×${m}</span>`).join('')}<div class="ask-arrow"></div></div>` : ''}<div class="ask-btns">${mul ? `<button class="ask-btn ad"><span class="ask-tag">광고</span><span data-am>×2 받기</span><small data-av>⭐ ${earned * 2}</small></button>` : ''}<button class="ask-btn plain"><span>그냥 받기</span><small>⭐ ${earned}</small></button></div>`);
        lay.appendChild(box);
        box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
        // 상자 칸 하나 채우기
        await wait(450); const fill = box.querySelector('.ask-bar i'), lab = box.querySelector('.ask-bar b'); const nn = Math.min(ct, cn + 1); fill.style.width = nn / ct * 100 + '%'; lab.textContent = nn + '/' + ct; play('chest', 1, .6);
        box.querySelector('.ask-chest').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }], { duration: 420 });
        st.chest = [nn, ct];
        // 배수 화살표 왕복
        let pick = 2, run = mul, a0 = performance.now();
        if (mul) { const arr = box.querySelector('.ask-arrow'), am = box.querySelector('[data-am]'), av = box.querySelector('[data-av]'), M = [2, 3, 5, 3, 2]; (function sw(t) { if (!run) return; const ph = ((t - a0) / 1400) % 2, k = ph < 1 ? ph : 2 - ph, x = 8 + k * (5 * 68 - 16); arr.style.left = x + 'px'; const m = M[Math.min(4, Math.floor(x / 68))]; if (m !== pick) { pick = m; am.textContent = '×' + m + ' 받기'; av.textContent = '⭐ ' + earned * m; } requestAnimationFrame(sw); })(a0); }
        const choice = await new Promise(res => { box.querySelector('.ask-btn.plain').onclick = () => res('plain'); const ad = box.querySelector('.ask-btn.ad'); if (ad) ad.onclick = () => res('ad'); });
        run = false; let amount = earned;
        if (choice === 'ad') { const ok = r.onAd ? await r.onAd() : await fakeAd(box); amount = ok ? earned * pick : earned; }
        // 재화가 날아가 쌓임
        const cEl = box.querySelector('[data-c]'), from = box.querySelector(choice === 'ad' ? '.ask-btn.ad' : '.ask-btn.plain').getBoundingClientRect(), to = cEl.getBoundingClientRect(), rr = root.getBoundingClientRect();
        const k = Math.min(12, amount); for (let i = 0; i < k; i++) { const s = el('div', 'ask-star', STAR); s.style.left = from.left - rr.left + from.width / 2 + 'px'; s.style.top = from.top - rr.top + 'px'; lay.appendChild(s); s.animate([{ transform: 'scale(.6)', left: s.style.left, top: s.style.top }, { transform: 'scale(1.1)', left: (from.left + to.left) / 2 - rr.left + (i % 2 ? 60 : -60) + 'px', top: (from.top + to.top) / 2 - rr.top + 'px', offset: .45 }, { transform: 'scale(.7)', left: to.left - rr.left + 'px', top: to.top - rr.top + 10 + 'px' }], { duration: 620, delay: i * 70, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { s.remove(); const add = Math.round(amount / k * (i + 1)) - Math.round(amount / k * i); st.coins += add; cEl.textContent = st.coins; nEl.textContent = st.coins; play('tick', 1 + i * .05, .45); }; }
        await wait(620 + k * 70 + 350);
        // 전환
        const wp = el('div', 'ask-wipe', fx('다음 판으로!', 34, PAL.gold, { ow: 6, iw: 4 })); lay.appendChild(wp);
        await wp.animate([{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)' }], { duration: 420, easing: 'ease-in' }).finished;
        box.remove(); st.level++; hud.querySelector('[data-lv]').textContent = st.level + '판'; st.badges = {}; st.combo = 0;
        await wait(500);
        await wp.animate([{ clipPath: 'circle(75% at 50% 50%)' }, { clipPath: 'circle(0% at 50% 50%)' }], { duration: 380, easing: 'ease-out' }).finished; wp.remove();
        return choice;
      },
      get state() { return { ...st }; }
    };
    async function fakeAd(box) { const f = el('div', 'ask-adfake', '광고 보는 중… (흉내 2초)'); box.appendChild(f); await wait(2000); f.remove(); return true; }
    return api;
  }
  window.ArinStageKit = { mount };
})();
