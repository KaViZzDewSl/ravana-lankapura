const V=G.V,S=G.stage.S,c=G.cam,P=G.post,r=G.r,o={};const cnt=f=>{r.info.reset();f();return [r.info.render.calls,r.info.render.triangles/1e3|0]};
for(const [n,x,z,a] of [['town',-452,0,1.57],['village',-250,95,.3],['jungle',-1040,-150,2.2]]){G.put(V(x,G.world.ground(x,900,z,1)+.1,z),a);G.cy=a;G.cp0=-.08;G.post.render=X.RR;await X.run(8,n);
let sh=0,fr=0;const a0=r.info.reset;for(let i=0;i<24;i++){r.info.reset();G.post.render=()=>{};G.fade=G.fadeTo=0;G.frame(1/60);G.post.render=X.RR;if(r.info.render.calls>5){sh++;fr+=r.info.render.triangles/1e3}}
const all=cnt(()=>P.first(S,c)),top=[];for(const g of S.children){if(!g.visible)continue;g.visible=false;const q=cnt(()=>P.first(S,c));g.visible=true;const d=[all[0]-q[0],all[1]-q[1]];if(d[1]>8||d[0]>8)top.push([(g.name||g.type+':'+(g.children[0]?.name||g.children[0]?.material?.name||g.material?.name||g.children.length)).slice(0,40),(g.isInstancedMesh?'i'+g.count:''),...d,g.geometry?.index?.count/3|0].join(' '))}
top.sort((a,b)=>b.match(/ (\d+) (\d+)$/)?.[1]-a.match(/ (\d+) (\d+)$/)?.[1]);o[n]={all,shadowFrames:sh+'/24 '+(fr/Math.max(sh,1)|0)+'k',top:top.slice(0,12)}}
return o
