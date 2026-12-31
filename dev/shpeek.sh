# a few pictures of some shots in one sheet: bash dev/shpeek.sh <page> <out.jpg> name name ...
P=$1; O=$2; shift 2; L=$(printf "'%s'," "$@")
MS=115000 node dev/on.mjs $P js "$(sed 's/^return \[G.r.domElement.*$//' dev/trail.js)
const c=document.createElement('canvas'),K=4,w=PO?270:480,hh=PO?480:270,L=[$L];c.width=w*K;c.height=hh*L.length;const x=c.getContext('2d');for(let r=0;r<L.length;r++){const n=await T.start(L[r]),N=Math.floor(n*30);let a=0;for(let i=0;i<N;i++){const d=i===Math.floor((a+.5)*N/K);T.go1(i,d);if(d){x.drawImage(G.r.domElement,a*w,r*hh,w,hh);a++}}}return {sheet:c.toDataURL('image/jpeg',.9)}" $O
