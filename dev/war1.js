const W=ms=>new Promise(r=>setTimeout(r,ms)),V=G.V;const X=window.X={RR:G.post.render.bind(G.post),w:{x:0,z:0,m:0,run:0,y:0},shots:[],W};G.tick=()=>{};
G.bot=()=>X.w;X.run=async(n,f)=>{for(let i=0;i<n;i++){G.fade=G.fadeTo=0;G.post.render=i>n-3?X.RR:()=>{};f?.(i);G.frame(1/30);if(i%12===0)await W(1)}};
X.snap=n=>{const c=document.createElement('canvas');c.width=640;c.height=360;c.getContext('2d').drawImage(G.r.domElement,0,0,640,360);X.shots.push([n,c])};
X.sheet=()=>{const S=X.shots,c=document.createElement('canvas'),q=Math.ceil(S.length/3);c.width=1920;c.height=q*360;const x=c.getContext('2d');x.font='18px sans-serif';S.forEach(([k,s],i)=>{x.drawImage(s,i%3*640,(i/3|0)*360);x.fillStyle='#fff';x.fillText(k,i%3*640+8,(i/3|0)*360+20)});return c.toDataURL('image/jpeg',.85)};
const CP=window.CP||24;if(G.mode!=='play')await G.begin('free');for(let i=0;i<80&&G.mode!=='play';i++)await W(250);G.free=false;G.S=G.steps();G.set.tips=1;const t=performance.now();G.go(G.S.findIndex(s=>s.cp===CP));for(let i=0;i<400&&!G.host?.live;i++)await W(200);
return [G.mode,G.ci,G.cp,!!G.host?.live,performance.now()-t|0,G.who];
