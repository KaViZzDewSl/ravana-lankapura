X.shots.length=0;const t=[];const n=()=>G.stage.S.children.filter(o=>o.isInstancedMesh&&/vat\(/.test(String(o.customDepthMaterial?.onBeforeCompile))||o.customDepthMaterial&&o.isInstancedMesh).map(o=>o.count);
for(let i=0;i<30&&!(G.realm.crowd);i++){await X.W(1500)}
for(const [k,x,z,a] of [['camp',-1866,-89,-1.57],['village',-2235,-52,-.6],['yakka',-2185,-778,-1.57]]){X.put(x,z,a);await X.run(10);await X.W(800);await X.run(6);X.snap(k);t.push([k,G.ui.big?.textContent])}
return {sheet:X.sheet(),t,WW,n:n(),c:!!G.realm.crowd};
