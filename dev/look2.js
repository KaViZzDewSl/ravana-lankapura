const V=G.V,B=await import('data:text/javascript,export default 1');X.shots.length=0;await G.begin('free');for(let i=0;i<160&&G.mode!=='play';i++)await X.W(250);
const go=async(x,z,a,n,day,wx,pit)=>{G.clean();G.free=true;if(day!=null)G.dayS=day;G.wx.set(wx||'clear',1);G.put(V(x,G.world.ground(x,900,z,1)+.1,z),a);G.cy=a;G.cp0=0;if(pit!=null)G.cpitch=pit;await X.run(70,n)};
const P=[[-300,2,1.6,'road'],[-1500,700,1,'south'],[-2900,-900,2,'forest'],[-700,-600,3,'edge']];
for(const p of P)await go(...p,.28);for(const p of P.slice(0,3))await go(p[0],p[1],p[2],p[3]+' heavy rain',.28,'heavy');for(const p of P.slice(0,3)){await go(p[0],p[1],p[2],p[3]+' dawn',.11);}
return {sheet:X.sheet(),wet:G.wx.wet,amb:G.amb,soft:G.post.soft,err:window.ERR||0}
