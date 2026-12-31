const V=G.V;X.shots.length=0;if(G.mode!=='play'){await G.begin('free');for(let i=0;i<200&&G.mode!=='play';i++)await X.W(250)}await X.W(500);G.wx?.set?.('clear',1);
const face=()=>Math.atan2(G.stage.sun.position.x-G.stage.sun.target.position.x,G.stage.sun.position.z-G.stage.sun.target.position.z);
G.put(V(-1500,G.world.ground(-1500,900,300,1)+.1,300),0);G.hero.set('free');
for(const [n,d] of [['before sunrise',.985],['sunrise',.02],['morning',.09],['noon',.32],['afternoon',.52],['golden',.595],['sunset',.63],['after sunset',.655],['moonrise',.73],['night',.82],['away from sunset',.625],['walking light',.56]]){G.day=d;let a=0;await X.run(40,null,()=>{a=face()+(n[0]==='a'&&n[1]==='w'?3.14:n==='walking light'?1.4:0);G.cy=a;G.hero.yaw=a;G.cp0=.10});await X.run(3,n,()=>{G.cy=a;G.cp0=.10})}
const gl=G.r.getContext();return {err:gl.getError(),prog:G.r.info.programs.filter(p=>p.diagnostics&&!p.diagnostics.runnable).length,day:G.day,sheet:X.sheet()}
