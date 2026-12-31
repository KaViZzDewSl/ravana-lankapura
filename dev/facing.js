// after a ride he must look where he walks: angle between his chest and his way, in degrees, for eight directions
const out=[];const turn=()=>{const e=G.R.g;e.updateMatrixWorld(true);const m=e.matrixWorld.elements;return Math.atan2(m[8],m[10])};G.life.horse.p.copy(G.hero.p);G.life.mount();for(let i=0;i<30;i++)G.frame(1/60);G.life.dismount();for(let i=0;i<60;i++)G.frame(1/60);
for(let k=0;k<8;k++){const a=k*Math.PI/4;G.hero.yaw=a;G.frame(1/60);let d=(turn()-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;out.push(Math.round(d*57.3))}return [G.hero.st,out]
