// v89 #M-1127-1705 「친 뒤 판 위쪽 빈 베이지 띠」 검사: 블록 땅 코스 모든 홀에서 컵 쪽으로 쳐서 멈춘 뒤, 판(캔버스) 위쪽 1/4에 종이색(THEME.paper)이 얼마나 보이는지
// 2% 넘으면 실패. 옛 판(BASE=…v88)에서는 실패가 나와야 검사가 제 구실을 함.
const {chromium,devices}=require('playwright');
(async()=>{ const br=await chromium.launch(); const ctx=await br.newContext({...devices['iPhone 14']}); const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto((process.env.BASE||'http://localhost:8765')+'/index.html?sim&all'); await pg.waitForTimeout(300);
 await pg.evaluate(()=>{ localStorage.clear(); localStorage.setItem('opg_lesson_done','1'); }); await pg.reload(); await pg.waitForTimeout(4000);
 const keys=process.argv.slice(2).length?process.argv.slice(2):['lesson','home','jamsil','hapcheon','pond','ferry','lake','sea','temple','reed','village','sunrise','harbor','valley','bamboo','kite'];
 const res=await pg.evaluate(async keys=>{ const P=__pg, out=[], sleep=ms=>new Promise(r=>setTimeout(r,ms)); const cv=document.getElementById('c');
  for(const k of keys){ ['title','journey','start','end','lessonDone','holeDone'].forEach(id=>{const e=document.getElementById(id); if(e) e.hidden=true});
   P.setCourse(k); P.startRound('today'); await sleep(150);
   for(let i=0;i<P.HOLES.length;i++){ P.loadHole(i); await sleep(80); const S=P.S; S.intro=null; S.attract=false; const c=P.cup(); const dx=c[0]-S.pos.x, dy=c[1]-S.pos.y, l=Math.hypot(dx,dy)||1;
    // 컵 앞 약 60에서 멈추도록: 공을 컵 쪽으로 옮겨 두고 살살
    S.pos={x:c[0]-dx/l*90, y:c[1]-dy/l*90}; S.vel={x:dx/l*40,y:dy/l*40}; S.moving=true;
    await sleep(2200);
    const g=cv.getContext('2d'), w=cv.width, hh=Math.floor(cv.height/4), d=g.getImageData(0,0,w,hh).data;
    out.push({k,i,px:(()=>{ let n=0,m=0; const pc=[239,232,214]; for(let j=0;j<d.length;j+=16){ m++; if(Math.abs(d[j]-pc[0])<4&&Math.abs(d[j+1]-pc[1])<4&&Math.abs(d[j+2]-pc[2])<4) n++; } return n/m; })()}); } }
  return out; }, keys).catch(e=>({err:e.message}));
 if(res.err){ console.log('실패',res.err); process.exit(1); }
 const bad=res.filter(r=>r.px>0.02); res.filter(r=>r.px>0).forEach(r=>console.log(r.k,r.i+1,'번 홀 종이색',(r.px*100).toFixed(1)+'%'));
 console.log(bad.length?'실패 '+bad.length+'개 (홀 '+res.length+'개 중)':'모두 통과 ('+res.length+'홀)', errs.length?errs:''); await br.close(); process.exit(bad.length||errs.length?1:0); })();
