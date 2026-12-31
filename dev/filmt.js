const V=G.V;const L=[];X.shots.length=0;await G.begin('free');for(let i=0;i<160&&G.mode!=='play';i++)await X.W(250);
for(const cp of [33,38]){G.free=false;G.S=G.steps();const k=G.S.findIndex(s=>s.cp===cp);G.go(k);for(let i=0;i<300&&!(G.cine&&G.mode==='cine');i++)await X.W(300);L.push([cp,G.mode,G.who]);
for(let i=0;i<620&&G.ci===k;i++){G.fade=G.fadeTo&&0;G.fade=0;const l=i%38===20;G.post.render=l?X.RR:()=>{};G.frame(1/30);if(l&&G.cine)X.snap(cp+' '+(i/30).toFixed(1)+' s shot '+G.cine.i);if(i%8===0)await X.W(1)}for(let i=0;i<100&&!(G.mode==='play'&&G.cur?.t);i++)await X.W(200);await X.run(20,cp+' play');L.push([G.ci-k,G.mode,G.cur?.cp,G.duel?.st,G.R.g.visible]);}
return {L,sheet:X.sheet()}
