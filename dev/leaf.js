const V=G.V;if(G.mode!=='play'){await G.begin('free');for(let i=0;i<200&&G.mode!=='play';i++)await X.W(250);await X.W(500)}G.wx?.set?.('clear',1);const K=document.createElement('canvas');K.width=1500;K.height=1400;const k=K.getContext('2d');let j=0;
for(const [x,z,a,p] of [[-250,95,.3,.16],[-560,60,.4,.10]]){G.put(V(x,G.world.ground(x,900,z,1)+.1,z),a);G.cy=a;await X.run(60,null,()=>{G.cp0=p});await X.run(3,'q',()=>{G.cp0=p});X.RR(G.stage.S,G.cam);const c=G.r.domElement;k.drawImage(c,c.width*.3,0,1500,700,0,700*j++,1500,700)}
return {sheet:K.toDataURL('image/jpeg',.92),w:G.r.domElement.width}
