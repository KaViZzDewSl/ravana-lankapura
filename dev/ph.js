const L=[],inf=G.r.info;const go=async(n,x,z,a)=>{X.put(x,z,a);await X.run(8);await X.W(500);inf.autoReset=false;inf.reset();G.post.render=X.RR;const t=performance.now();G.frame(1/30);L.push([n,'calls',inf.render.calls,'tris',inf.render.triangles,'cpu',(performance.now()-t)|0]);inf.autoReset=true};
await go('old village',30,150,2);await go('jungle',-1760,-20,-1.57);await go('road',-1000,85,-1.57);await go('gama',-2235,-52,-.6);
// horse and Monara limits
const H=G.life.horse;H.p.set(-3757,G.world.ground(-3757,900,0,1),0);H.step(1/60,{x:-1,z:0,m:1,run:1});L.push(['horse x',H.p.x|0]);return L;
