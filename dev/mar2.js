await X.start(33);const L=[G.who,G.hero.wid,G.R.bow&&1],D=G.duel;X.shots.length=0;await X.run(110,'risen');
let last='',acts={},hp0=G.boss.hp,t=0,seen={},deadAt;const H=G.hero;
for(let i=0;i<4200;i++){G.fade=G.fadeTo=0;const s=G.duel?.st||'none';if(s!==last){L.push([(i/30).toFixed(1),s,Math.round(G.boss?.hp||0),Math.round(H.hp),H.st]);last=s;}
H.hp=Math.max(H.hp,60);const shot=(!seen[s]&&(s.includes('slam')||s.includes('wave')||s.includes('spit'))&&(seen['t'+s]=(seen['t'+s]||0)+1)>46)||(s.startsWith('deep')&&!seen[s]&&(seen['t'+s]=(seen['t'+s]||0)+1)>60)||(s.startsWith('dead')&&!seen[s]&&(seen['t'+s]=(seen['t'+s]||0)+1)>45);
if(shot)seen[s]=1;const of=G.duel?.offer?.();if(of&&i%8===0)of.f();else if(!s.startsWith('deep')&&i%16===0)H.press('atk');
if(s.startsWith('deep')&&G.cur.go){const q=G.cur.go,dx=q.x-H.p.x,dz=q.z-H.p.z;G.cy=Math.atan2(dx,dz);G.cp0=Math.max(-1,Math.min(.7,(q.y-H.p.y)/4));{const l=Math.hypot(dx,dz)||1;X.w.m=l>1?1:.3;X.w.x=dx/l;X.w.z=dz/l}}else{X.w.m=0;if(G.duel){const P=G.fight.list[0]?.p;if(P){G.cy=Math.atan2(P.x-H.p.x,P.z-H.p.z);G.cp0=.32}}}
G.post.render=shot?X.RR:()=>{};G.frame(1/30);if(shot)X.snap(s);if(i%10===0)await X.W(1);if(!G.duel&&i>200)break;}
await X.run(40,'after');return {L,mode:G.mode,ci:G.ci,k:X.k,sheet:X.sheet()};
