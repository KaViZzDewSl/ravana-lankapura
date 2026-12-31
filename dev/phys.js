const V=G.V;X.shots.length=0;if(G.mode!=='play'){await G.begin('free');for(let i=0;i<200&&G.mode!=='play';i++)await X.W(250)}await X.W(500);
const x=-1500,z=300;G.put(V(x,G.world.ground(x,90,z,1),z),.5);G.cy=.5;G.hero.set('free');await X.run(60,'before',()=>{G.cp0=-.28});
const b0=G.bot;G.bot=g=>({x:Math.sin(.5),z:Math.cos(.5),m:.55,run:0});
await X.run(70,null,()=>{G.cp0=-.28});G.bot=b0;
const yaw=G.cy;await X.run(14,null,()=>{G.cy=yaw+3.14;G.cp0=-.35});await X.run(3,'track behind',()=>{G.cy=yaw+3.14;G.cp0=-.35});
const T=G.THREE?0:0;const u=G.stage.gm.uniforms.uTr.value.map(v=>+v.z.toFixed(2));
await X.run(10,null,()=>{G.cy=yaw;G.cp0=-.2});G.fx.ring(G.hero.p);
for(const [n,k] of [['blow .1s',6],['blow .3s',12],['blow .8s',28]])await X.run(k,n,()=>{G.cy=yaw;G.cp0=-.2});
await X.run(150,'after 5s',()=>{G.cy=yaw;G.cp0=-.2});
return {u,p:G.hero.p.toArray().map(v=>+v.toFixed(1)),sh:G.stage.gm.uniforms.uSh.value.z,sheet:X.sheet()}
