const V=G.V;X.shots.length=0;if(G.mode!=='play'){await G.begin('free');for(let i=0;i<200&&G.mode!=='play';i++)await X.W(250)}await X.W(500);G.wx?.set?.('clear',1);const T=[];const fs=G.stage.farShadow.bind(G.stage);G.stage.farShadow=()=>{const t=performance.now();fs();T.push(performance.now()-t|0)};
G.put(V(-330,G.world.ground(-330,90,30,1),30),1.2);
const e0=G.sunK,o=[];for(const cp of [35,37]){try{await X.start(cp);await X.run(90,null);await X.run(2,'story '+cp);const S=G.stage.sun;o.push([cp,G.dayS,+G.gold.toFixed(2),+S.intensity.toFixed(2)])}catch(e){o.push([cp,String(e).slice(0,80)])}}
return {T,o,sheet:X.sheet()}
