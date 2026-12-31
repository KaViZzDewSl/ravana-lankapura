const V=G.V;X.shots.length=0;if(G.mode!=='play'){await G.begin('free');for(let i=0;i<200&&G.mode!=='play';i++)await X.W(250)}await X.W(500);G.wx?.set?.('clear',1);
const go=async(n,x,z,yaw,p,h=0)=>{G.put(V(x,G.world.ground(x,900,z,1)+h,z),yaw);G.hero.set(h?'soar':'free');await X.run(h?20:60,null,()=>{G.cp0=p});await X.run(3,n,()=>{G.cp0=p})};
await go('forest',-2900,-900,2,-.05);await go('palms',-250,95,.3,.05);await go('from the air',-1040,-150,2.2,-.35,45);G.dayS=.02;await go('night',-1500,300,.5,-.1);G.dayS=.28;G.wx?.set?.('thunder',1);await go('storm',-560,60,.4,-.1);G.wx?.set?.('clear',1);await go('village',-262,40,.2,-.05);
const gl=G.r.getContext();return {err:gl.getError(),prog:G.r.info.programs.filter(p=>p.diagnostics&&!p.diagnostics.runnable).length,sheet:X.sheet()}
