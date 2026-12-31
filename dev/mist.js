const V=G.V;X.shots.length=0;if(G.mode!=='play'){await G.begin('free');for(let i=0;i<200&&G.mode!=='play';i++)await X.W(250)}await X.W(500);
const at=(x,z,y0=300)=>G.put(V(x,G.world.ground(x,y0,z,1)+.1,z),0);const see=async(n,k,a,c=.08)=>{await X.run(k,null,()=>{G.cy=a;G.cp0=c});await X.run(2,n,()=>{G.cy=a;G.cp0=c})};
const wx=(k)=>{G.wx.set(k,1);G.wx.left=999;const s={mist:['mi',1],sand:['sd',1]}[k];G.wx.mi=G.wx.sd=0;if(s)G.wx[s[0]]=s[1]};
G.hero.set('free');wx('clear');G.wx.roll=1;G.wx.mi=1;G.day=.025;at(-1500,300);await see('morning mist, meadow',60,1.0);
G.put(V(-452,.1,0),0);G.day=.03;G.wx.mi=1;await see('morning mist, gate',60,1.57);
G.put(V(-20,168.1,20),0);G.day=.03;G.wx.mi=1;await see('mist from the summit',90,-1.2,.25);
G.day=.4;wx('mist');at(-1500,300);await see('mist by day',60,2.6);
wx('sand');G.put(V(-452,.1,0),0);await see('sand storm, gate',90,1.57);at(-1500,300);await see('sand storm, meadow',60,.9);
wx('twist');G.wx.tw&&(G.wx.tw.on=0);await X.run(60,null,()=>{G.cy=.9;G.cp0=.0});const T=G.wx.tw,aim=()=>{const T=G.wx.tw;return Math.atan2(T.x-G.hero.p.x,T.z-G.hero.p.z)};
await X.run(90,'whirl 5 s',()=>{G.cy=aim();G.cp0=-.02});const d1=Math.hypot(T.x-G.hero.p.x,T.z-G.hero.p.z);await X.run(270,'whirl 14 s',()=>{G.cy=aim();G.cp0=-.02});
T.x=G.hero.p.x+3;T.z=G.hero.p.z;let up=0;const y0=G.hero.p.y,st=new Set();await X.run(20,'caught',()=>{up=Math.max(up,G.hero.p.y-y0);st.add(G.hero.st)});await X.run(120,'after',()=>{up=Math.max(up,G.hero.p.y-y0);st.add(G.hero.st)});
G.wx.set('clear');await X.run(240,'gone');
return {err:G.r.getContext().getError(),bad:G.r.info.programs.filter(p=>p.diagnostics&&!p.diagnostics.runnable).length,d1,up,st:[...st],end:G.hero.st,hp:G.hero.hp,tw:!!G.wx.tw,sheet:X.sheet()}
