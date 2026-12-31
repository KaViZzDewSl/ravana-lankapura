const V=G.V,S=G.stage.S,c=G.cam,P=G.post,r=G.r,o={},M=r.shadowMap;
const path=m=>{const a=[];let q=m;while(q&&q!==S){a.unshift(q.name||q.parent?.children.indexOf(q));q=q.parent}return a.slice(0,3).join('/')};
for(const [n,x,z,a] of [['town',-452,0,1.57],['jungle',-1040,-150,2.2]]){G.put(V(x,G.world.ground(x,900,z,1)+.1,z),a);G.cy=a;G.cp0=-.08;G.post.render=X.RR;await X.run(4,n);
const L={},rb=r.renderBufferDirect.bind(r);let pass='';r.renderBufferDirect=(cam,sc,g,mt,ob,gr)=>{const t=(gr?gr.count:g.index?g.index.count:g.attributes.position.count)/3*(ob.isInstancedMesh?ob.count:1)/1e3;const k=pass+' '+path(ob);(L[k]||=[0,0,mt.name||mt.type,mt.alphaTest||'']);L[k][0]++;L[k][1]+=t;rb(cam,sc,g,mt,ob,gr)};
M.autoUpdate=false;M.needsUpdate=false;pass='pic';P.first(S,c);const A=[r.info.render.calls];M.needsUpdate=true;const f=M.render.bind(M);M.render=(...q)=>{pass='sh';f(...q);pass='pic2'};P.first(S,c);M.render=f;delete r.renderBufferDirect;r.renderBufferDirect=rb;
const sum=p=>Object.entries(L).filter(e=>e[0].startsWith(p+' ')).reduce((s,e)=>[s[0]+e[1][0],s[1]+e[1][1]|0],[0,0]);o[n]={pic:sum('pic'),sh:sum('sh'),top:Object.entries(L).filter(e=>!e[0].startsWith('pic2')).sort((a,b)=>b[1][1]-a[1][1]).slice(0,20).map(([k,v])=>k+' x'+v[0]+' '+(v[1]|0)+'k '+v[2]+' '+v[3])}}
o.names=S.children.map((g,i)=>i+':'+(g.name||g.children.length)).length;return o
