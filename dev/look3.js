const V=G.V;X.shots.length=0;await G.begin('free');for(let i=0;i<160&&G.mode!=='play';i++)await X.W(250);const S=G.stage.S,c=G.cam;
const go=async(x,z,a,n,day,wx,h)=>{G.clean();G.free=true;G.dayS=day;G.wx.set(wx||'clear',1);G.put(V(x,G.world.ground(x,900,z,1)+.1,z),a);G.cy=a;G.cp0=0;await X.run(60,n);const y=G.world.ground(x,900,z,1);c.position.set(x-Math.sin(a)*4+2.2,y+(h||1.1),z-Math.cos(a)*4);c.lookAt(x+Math.sin(a)*8,y-.2,z+Math.cos(a)*8);c.updateMatrixWorld();G.post.render=X.RR;G.post.render(S,c);X.snap(n+' low')};
await go(-2900,-900,2,'forest',.28);await go(-2900,-900,.4,'forest b',.28);await go(-290,14,1.6,'verge',.28);await go(-2900,-900,2,'forest rain',.28,'heavy');G.wx.r=0;await go(-2900,-900,.4,'dawn',.11);await go(-2900,-900,.4,'evening',.60);
return {sheet:X.sheet()}
