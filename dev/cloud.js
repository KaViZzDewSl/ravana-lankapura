const V=G.V;X.shots.length=0;if(G.mode!=='play'){await G.begin('free');for(let i=0;i<200&&G.mode!=='play';i++)await X.W(250)}await X.W(500);G.wx?.set?.('clear',1);G.put(V(-1500,G.world.ground(-1500,900,300,1)+.1,300),0);
const a=.9;const see=async(n,k)=>{await X.run(k,null,()=>{G.cy=a;G.cp0=.42});await X.run(2,n,()=>{G.cy=a;G.cp0=.42})};
G.day=.40;await see('0 s',30);for(const n of ['5 s','10 s','20 s']){const t=n==='20 s'?300:150;await see(n,t)}G.day=.61;await see('sunset sky',30);G.day=.02;await see('sunrise sky',30);
return {sheet:X.sheet()}
