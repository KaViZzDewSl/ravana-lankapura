// plays the fight with Jatayu by itself: what happens, and pictures of the moments asked for in window.WANT
G.free=false;G.S=G.steps();const i=G.S.findIndex(s=>s.need?.[0]==='jatayu'&&s.run&&s.t);G.set.tips=1;G.go(i);for(let k=0;k<400&&!(G.duel);k++)await new Promise(r=>setTimeout(r,150));
const h=G.hero,B=G.cast.jatayu,log=[],shots=[];let last='',T=0;const V=G.V,w={x:0,z:0,m:0,run:1,y:0,block:0,down:0,up:0,dn:0};G.bot=()=>w;const seen={};
const snap=k=>{const d=G.r.domElement,c=document.createElement('canvas');c.width=640;c.height=360;c.getContext('2d').drawImage(d,0,0,640,360);shots.push([k,c])};
const N=window.STEPS||9000,RR=G.post.render.bind(G.post);const t0=performance.now();
for(let n=0;n<N&&G.duel&&performance.now()-t0<(window.LIM||60000);n++){const p=B.p,d=V(p.x-h.p.x,p.y-h.p.y,p.z-h.p.z),l=d.length();
 G.cy=Math.atan2(d.x,d.z);if(h.st==='soar')G.cp0=Math.asin(Math.max(-.95,Math.min(.6,d.y/l)));
 if(h.st==='soar'){const go=B.st==='tired'||l>60;w.x=d.x/Math.hypot(d.x,d.z);w.z=d.z/Math.hypot(d.x,d.z);w.m=go&&l>9?1:0;w.up=B.st==='tired'&&d.y>-1?1:0;w.block=0;if(n%6===0)h.press('atk');if(B.st==='dive'&&l<34&&n%20===0)h.press('roll');}
 else if(h.st==='perch'){w.m=0;w.up=0;w.block=h.hold?1:0;if(n%8===0)h.press('atk');}
 if(window.FAST&&G.boss&&B.st==='back')G.boss.hp=Math.min(G.boss.hp,[1010,510,10][G.boss.max?Math.min(2,G.__ph||0):0]||G.boss.hp);const k=B.st+'/'+h.st+(h.hold?'/hold':'')+(h.stabT>=0?'/stab':''),want=k!==last&&(seen[k]=(seen[k]||0)+1)<2&&!window.FAST||(B.st==='fall'&&n%(window.EV||55)===0);
 if(window.FAST&&k!==last&&/^(glide|fall)/.test(k)&&/^back/.test(last))G.__ph=(G.__ph||0)+1;if(k!==last&&log.length<70)log.push((T).toFixed(1)+' '+k+' hp'+(G.boss?.hp|0)+' me'+(h.hp|0));last=k;const pic=want&&shots.length<(window.MAXS||16);window.PEND=pic?6:window.PEND;const draw=window.PEND===1;if(window.PEND)window.PEND--;G.post.render=draw?RR:()=>{};G.fade=G.fadeTo=0;G.frame(1/30);T+=1/30*1;if(draw)snap(k+' '+T.toFixed(0)+'s');}
G.post.render=RR;const c=document.createElement('canvas'),q=Math.ceil(shots.length/4);c.width=1920;c.height=q*270||10;const x=c.getContext('2d');x.font='15px sans-serif';shots.forEach(([k,s],i)=>{x.drawImage(s,i%4*480,(i/4|0)*270,480,270);x.fillStyle='#fff';x.fillText(k,i%4*480+8,(i/4|0)*270+18)});
return{sheet:c.toDataURL('image/jpeg',.88),T,ms:performance.now()-t0|0,duel:!!G.duel,log};
