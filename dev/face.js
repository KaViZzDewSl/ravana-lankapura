const V=G.V,T=G.THREE;X.shots.length=0;if(G.mode!=='play'){await G.begin('free');for(let i=0;i<200&&G.mode!=='play';i++)await X.W(250)}await X.W(500);const L=G.life.list;
const cap=async(a,n,d)=>{const h=a.rig.b.head,p=V();G.scene;h.getWorldPosition(p);const f=V(0,0,1).applyQuaternion(a.g.quaternion);const c=G.cam,o=[c.position.clone(),c.quaternion.clone(),c.fov];p.y+=.09*a.k;c.position.copy(p).addScaledVector(f,d).add(V(f.z*.18*d,0.02,-f.x*.18*d));c.lookAt(p);c.fov=30;c.updateProjectionMatrix();c.updateMatrixWorld();for(let i=0;i<3;i++)X.RR(G.stage.S,c);X.snap(n);c.position.copy(o[0]);c.quaternion.copy(o[1]);c.fov=o[2];c.updateProjectionMatrix()};
G.cy=1.2;G.cp0=0;await X.run(20,null);await cap(G.R,'Ravana',.75);
for(const v of L.slice(0,4)){G.put(V(v.p.x+Math.sin(v.yaw)*4,v.p.y,v.p.z+Math.cos(v.yaw)*4),v.yaw+3.14);await X.run(14,null);await cap(v.a,v.job,.75)}
G.rama.show(true);G.rama.g.position.copy(G.hero.p).add(V(1.5,0,0));G.rama.pose(.03,'stand',{});G.rama.g.updateMatrixWorld(true);await cap(G.rama,'Rama',.75);
return {sheet:X.sheet()}
