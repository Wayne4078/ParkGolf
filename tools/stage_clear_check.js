// 판 끝 축하(v89, 공용 arin-stage-kit) 검사: 라운드 끝 → 축하 무대(오늘도/완주/★N홀 M타★/성공!)가 결과표 위에 뜨고, 누르면 사라지고, 위 막대는 안 보이고, 배우기 끝엔 안 뜸
const {chromium,devices}=require('playwright');
const R=[]; const ok=(n,c,i)=>{ R.push(!!c); console.log((c?'통과':'실패'),n,i!==undefined?JSON.stringify(i):''); };
(async()=>{ const br=await chromium.launch(); const ctx=await br.newContext({...devices['iPhone 13']}); const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto((process.env.BASE||'http://localhost:8765')+'/index.html?sim&all'); await pg.waitForTimeout(300);
 await pg.evaluate(()=>{ localStorage.clear(); localStorage.setItem('opg_lesson_done','1'); }); await pg.reload(); await pg.waitForTimeout(4000);
 ok('공용 부품이 실렸음', await pg.evaluate(()=>!!window.ArinStageKit));
 await pg.evaluate(()=>{ ['title','journey','start'].forEach(id=>{const e=document.getElementById(id); if(e) e.hidden=true}); const P=__pg; P.setCourse('home'); P.startRound('today'); P.S.strokes=P.HOLES.map(h=>h.par); P.S.hi=P.HOLES.length-1; P.finishRound(); });
 await pg.waitForTimeout(1500);
 const a=await pg.evaluate(()=>{ const s=document.querySelector('.ask-stage'); const hud=document.querySelector('.ask-hud'); const end=document.getElementById('end'); return { stage:!!s, txt:s?s.textContent.replace(/\s+/g,''):'', hud:hud?getComputedStyle(hud).display:'none', end:end&&!end.hidden, font:s?getComputedStyle(s).fontFamily:'' }; });
 const par=await pg.evaluate(()=>__pg.HOLES.reduce((x,h)=>x+h.par,0)), n=await pg.evaluate(()=>__pg.HOLES.length);
 ok('라운드 끝: 축하 무대가 뜸', a.stage, a); ok('글자: 오늘도·완주·'+n+'홀 '+par+'타·성공', a.txt.includes('오늘도')&&a.txt.includes('완주')&&a.txt.includes(n+'홀'+par+'타')&&a.txt.includes('성공'), a.txt);
 ok('위 막대(별·콤보) 숨김', a.hud==='none'); ok('축하 중엔 결과표·호외가 아직 안 뜸(가려지지 않게)', !a.end && !(await pg.evaluate(()=>__pg.paper.isOpen()))); ok('게임 글꼴', /Black Han Sans/.test(a.font), a.font);
 await pg.screenshot({path:process.env.SHOT||'/tmp/stage_clear.png'});
 await pg.mouse.click(195,400); await pg.waitForTimeout(600);
 ok('누르면 넘어감', await pg.evaluate(()=>!document.querySelector('.ask-stage'))); await pg.waitForTimeout(1500); ok('넘어간 뒤 결과표(또는 호외)가 뜸', await pg.evaluate(()=>!document.getElementById('end').hidden || __pg.paper.isOpen())); await pg.evaluate(()=>{ if(__pg.paper.isOpen()) __pg.paper.back(); }); await pg.waitForTimeout(600);
 ok('끝난 뒤 남은 막이 결과표 누르기를 막지 않음', await pg.evaluate(()=>{ const r=document.getElementById('kitRoot'); return !r || getComputedStyle(r).pointerEvents==='none' && ![...r.querySelectorAll('*')].some(e=>getComputedStyle(e).pointerEvents==='auto' && e.getBoundingClientRect().width>0 && !e.classList.contains('ask-hud') && !e.closest('.ask-hud')); }));
 // 4초 지나면 저절로 사라짐
 await pg.evaluate(()=>{ document.getElementById('end').hidden=true; const P=__pg; P.startRound('today'); P.S.strokes=P.HOLES.map(h=>h.par); P.finishRound(); }); await pg.waitForTimeout(4600);
 ok('누르지 않아도 4초 남짓 뒤 사라짐', await pg.evaluate(()=>!document.querySelector('.ask-stage')));
 // 배우기 끝은 따로(배우기 끝 화면) — 무대 없음
 await pg.evaluate(()=>{ document.getElementById('end').hidden=true; const P=__pg; P.setCourse('lesson'); P.startRound('today'); P.finishRound(); }); await pg.waitForTimeout(1500);
 ok('배우기 끝엔 안 뜸', await pg.evaluate(()=>!document.querySelector('.ask-stage')));
 ok('오류 없음', errs.length===0, errs);
 const bad=R.filter(x=>!x).length; console.log(bad?'실패 '+bad+'개':'모두 통과 ('+R.length+'개)'); await br.close(); process.exit(bad?1:0); })();
