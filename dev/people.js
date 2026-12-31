// what the villagers do through ten minutes of day and three of night, and one picture spot by the busiest of them
const L=G.life.list,fr=G.frame;G.frame=()=>{};const H=1/30,out={};const run=(s,k,n)=>{const st={};let mv=0,talk=0,stuck=0;const last=L.map(o=>o.p.clone());G.night=n;for(let i=0;i<s/H;i++){G.now+=H;for(const o of L){if(o.mount)continue;o.step(H)}if(i%30===0)for(const o of L){st[o.st]=(st[o.st]||0)+1;if(o.lines)talk++}}
const far=L.map((o,i)=>o.p.distanceTo(last[i]));out[k]={st,talk,moved:far.filter(d=>d>2).length,people:L.length,nan:L.filter(o=>!Number.isFinite(o.p.x)).length,low:L.filter(o=>o.p.y<-2).length}};
G.hero.p.set(-300,2,40);run(300,'day',0);run(120,'night',1);
G.night=0;run(90,'morning',0);G.frame=fr;return out
