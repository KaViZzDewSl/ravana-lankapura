for(let i=0;i<160&&!(window.G&&G.mode==='menu');i++)await new Promise(r=>setTimeout(r,400));
const S=document.createElement('canvas');S.width=1100;S.height=930;const k=S.getContext('2d'),O=[];let n=0;const t0=performance.now();let fin=0;
const p=G.after().then(()=>fin=performance.now()-t0).catch(e=>O.push('ERR '+e));
while(!fin&&performance.now()-t0<70000){await new Promise(r=>setTimeout(r,3200));const v=[...document.querySelectorAll('.comic video')].pop();const x=(n%4)*275,y=(n/4|0)*155;if(v&&n<24){k.drawImage(v,x,y,275,155);}O.push([((performance.now()-t0)/1000).toFixed(1),v?.dataset.f,v?.currentTime.toFixed(1),document.querySelector('.sub:not(.off)')?.textContent.slice(0,40),document.querySelector('.years:not(.off)')?.textContent,document.querySelector('.big:not(.off)')?.textContent]);n++;}
return {sheet:S.toDataURL('image/jpeg',.8),fin,O};
