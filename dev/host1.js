const W=ms=>new Promise(r=>setTimeout(r,ms)),V=G.V;const X=window.X={RR:G.post.render.bind(G.post),w:{x:0,z:0,m:0,run:0,y:0},shots:[],W};G.tick=()=>{};
if(G.mode!=='play'||!G.free){G.begin('free');for(let i=0;i<100&&G.mode!=='play';i++){await W(200);G.frame(1/30)}}
G.bot=()=>X.w;X.run=async(n,f)=>{for(let i=0;i<n;i++){G.fade=G.fadeTo=0;G.post.render=i>n-3?X.RR:()=>{};f?.(i);G.frame(1/30);if(i%12===0)await W(1)}};
X.snap=n=>{const c=document.createElement('canvas');c.width=640;c.height=360;c.getContext('2d').drawImage(G.r.domElement,0,0,640,360);X.shots.push([n,c])};
X.put=(x,z,yaw)=>{G.big.step(V(x,0,z),1);G.put(V(x,G.world.ground(x,900,z,1),z),yaw)};
X.sheet=()=>{const S=X.shots,c=document.createElement('canvas'),q=Math.ceil(S.length/3);c.width=1920;c.height=q*360;const x=c.getContext('2d');x.font='18px sans-serif';S.forEach(([k,s],i)=>{x.drawImage(s,i%3*640,(i/3|0)*360);x.fillStyle='#fff';x.fillText(k,i%3*640+8,(i/3|0)*360+20)});return c.toDataURL('image/jpeg',.85)};
X.put(-1240,60,-1.57);await X.run(6);const t=performance.now();const K={r:[await G.hire(G,'rak0')],v:[await G.hire(G,'van0'),await G.hire(G,'van1')]};const t1=performance.now();
const h=G.host=new G.Host(G);await h.make(K,()=>W(1));const t2=performance.now();h.start({at:V(-1250,0,60),dir:-Math.PI/2,R:80});
return {hire:t1-t|0,make:t2-t1|0,tris:h.packs.map(s=>s.map(k=>k.map(p=>p.G.index.count/3|0))),N:h.N};
