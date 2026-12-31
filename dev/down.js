const V=G.V,o={};X.shots.length=0;await G.begin('free');for(let i=0;i<200&&G.mode!=='play';i++)await X.W(250);await X.W(800);
const dark=()=>{const c=document.createElement('canvas'),s=G.r.domElement;c.width=400;c.height=200;const x=c.getContext('2d');x.drawImage(s,0,0,400,200);const d=x.getImageData(0,0,400,200).data,r=[];const L=(i,j)=>{const k=(j*400+i)*4;return d[k]+d[k+1]+d[k+2]};for(let j=3;j<197;j++){let n=0;for(let i=0;i<400;i++){const m=L(i,j);if(m<.55*Math.min(L(i,j-3),L(i,j+3)))n++}if(n>90)r.push('row'+j+':'+n)}for(let i=3;i<397;i++){let n=0;for(let j=0;j<200;j++){const m=L(i,j);if(m<.55*Math.min(L(i-3,j),L(i+3,j)))n++}if(n>50)r.push('col'+i+':'+n)}return r.join()};
for(const g of [0,1]){G.set.gen=g;G.steps2();o['on'+g]=G.gen.on;
for(const [n,x,z,up] of [['road',G.VIL?.x,0,0],['spot',null,null,0],['sky',null,null,70]]){if(up){const p=G.hero.p;G.put(V(p.x,p.y+up,p.z),1);G.hero.set('soar')}
for(const p of [-.5,-.9,-1.15]){let e=0;await X.run(g?14:9,null,i=>{G.cp0=p;G.cy+=g?.02:0});G.cp0=p;await X.run(g?4:2,`${n} gen${g} ${p}`,()=>{G.cp0=p});o[n+g+p]=dark()}}G.put(G.hero.safe.clone(),1)}
return {o,vil:!!G.VIL,sheet:X.sheet()}
