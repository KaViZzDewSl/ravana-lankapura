// plays the king by random thumbs, straight through the physics, and reports where he is held or goes wrong. window.SOAK = { n: steps, seed }
const h=G.hero,F=G.fight,rng=(s=>()=>((s=Math.imul(s^s>>>15,1|s))^(s+=Math.imul(s^s>>>7,61|s)),((s^s>>>14)>>>0)/4294967296))((window.SOAK||{}).seed||5);
G.freeze=1;const fr=G.frame;G.frame=()=>{};const V=G.V,out=[],st={},H=1/120;let I={x:0,z:0,m:0,run:0},ch=0,hold=0,pp=h.p.clone(),still=0,maxDoll=0,doll=0,now=performance.now();
const N=(window.SOAK||{}).n||60000;for(let i=0;i<N;i++){if((ch-=H)<0){ch=.4+rng()*2.6;const a=rng()*6.283,m=rng()<.12?0:rng()<.3?.5:1;I={x:Math.sin(a),z:Math.cos(a),m,run:m===1&&rng()<.6,block:0,up:rng()<.42,down:0,dn:0,y:0};G.camF.set(Math.sin(a),(rng()-.5)*.9,Math.cos(a));if(I.up)h.press('jump')}
if(rng()<H*.5)h.press('jump');if(rng()<H*.12)h.press('roll');if(rng()<H*.15)h.press('atk');if(rng()<H*.04)h.press('hv');if(rng()<H*.03)h.press('sup');G.now+=H;h.step(H,I);st[h.st+(h.gl?'-glide':'')]=(st[h.st+(h.gl?'-glide':'')]||0)+1;
if(!Number.isFinite(h.p.x+h.p.y+h.p.z)){out.push(['NaN',h.st,i]);break}
if(h.st==='doll'){doll+=H}else{if(doll>maxDoll)maxDoll=doll;doll=0}
if(i%60===0){const d=h.p.distanceTo(pp);still=d<.05&&(I.m>.3||I.up)&&!/work/.test(h.st)?still+.5:0;pp.copy(h.p);if(still>4){out.push([h.st,+h.p.x.toFixed(1),+h.p.y.toFixed(1),+h.p.z.toFixed(1),+h.t.toFixed(1)]);still=0;if(out.length>25)break}}
if(i%14400===0&&i){const p=[[-236,3,140],[-300,1,20],[-68,51,0],[0,75,-130],[-5,163,-92],[-420,1,10],[-350,2,120],[-150,1,60]][(i/14400)%8|0];h.p.set(...p);h.p.y=G.world.ground(p[0],p[1]+3,p[2],2);h.o.copy(h.p);h.set('free');h.on=true}
if(i%2000===0&&performance.now()-now>85000){out.push('time '+i);break}}
G.frame=fr;return{out,st,maxDoll:+maxDoll.toFixed(1),ms:performance.now()-now|0,hp:h.hp}
