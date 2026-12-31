// how long the frames of each story film take: window.CL = [step numbers], sec = seconds watched
const S=G.S,out=[],W=ms=>new Promise(r=>setTimeout(r,ms));const fr=G.frame.bind(G);let L=[];G.frame=dt=>{const a=performance.now();fr(dt);L.push([a,performance.now()-a])};
const sum=()=>{const j=L.map(x=>x[1]).sort((a,b)=>a-b),g=L.slice(1).map((x,i)=>x[0]-L[i][0]),n=j.length;return{n,mid:+(j[n>>1]||0).toFixed(0),p95:+(j[n*.95|0]||0).toFixed(0),worst:+(j[n-1]||0).toFixed(0),hitch:g.filter(x=>x>90).length,gap:+Math.max(0,...g).toFixed(0),calls:G.r.info.render.calls}};
L=[];await W(2500);out.push(['free',sum()]);for(const i of window.CL||[]){L=[];G.go(i);await W(window.SEC||4500);out.push([i,G.mode,sum()]);if(G.mode==='cine'){G.busy=0;G.cineDone();await W(700)}}return out
