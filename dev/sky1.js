const H=G.hero,L=[];X.shots.length=0;G.hero.pr=100;H.sunP=100;const step=async(n,f)=>{for(let i=0;i<n;i++){const s=f?.(i);G.fade=G.fadeTo=0;G.post.render=s?X.RR:()=>{};G.frame(1/30);if(s)X.snap(s);if(i%10===0)await X.W(1)}};
if(G.host?.live)await step(300,()=>0);
for(let k=0;k<2;k++){X.w={x:0,z:0,m:0,run:0,y:0,up:0};await step(8,i=>{if(i===0)H.press('jump')});await step(10,i=>{if(i===3)H.press('jump')});if(H.st==='soar')break;}
X.w.up=1;await step(55,()=>{H.sunP=100});X.w.up=0;L.push([H.st,H.p.y|0]);
const p=G.host?.live?G.host.thick(H.p,60):null;if(p)G.cy=Math.atan2(p.x-H.p.x,p.z-H.p.z);G.cp0=-.62;await step(12);const o0=G.host?.own;
G.fireBot=1;await step(75,i=>{G.cy+=.004;H.sunP=100;return i===8?'eyes':i===40?'eyes 1.3 s':i===74?'eyes 2.5 s':0});G.fireBot=0;L.push(['own after eyes',G.host?.own-o0,H.st]);await step(10);const o1=G.host?.own;H.press('hv');
await step(75,i=>{if(i%3===0)L.push([i,H.st,+H.p.y.toFixed(1),H.spd|0]);return [6,11,14,17,20,24,34,50].includes(i)?'punch f'+i+' '+H.st:0});L.push(['own after punch',G.host?.own-o1]);
return {L,sheet:X.sheet()};
