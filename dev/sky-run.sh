MS=60000 node dev/on.mjs ro open "http://localhost:5231/?dev&q=${Q:-1}" ${WH:-960 540 1}; MS=120000 node dev/on.mjs ro js "for(let i=0;i<270&&!(window.G&&G.mode==='menu'&&G.post);i++)await new Promise(r=>setTimeout(r,400));return G.mode"
MS=200000 node dev/on.mjs ro js "window.CP=24;$(cat dev/war1.js)"; MS=200000 node dev/on.mjs ro js "$(cat dev/sky1.js)" "$TEMP/rv/sky.jpg"
