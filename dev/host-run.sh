MS=60000 node dev/on.mjs ro open "http://localhost:5231/?dev&q=${1:-1}" ${2:-960 540 1}; MS=120000 node dev/on.mjs ro js "for(let i=0;i<270&&!(window.G&&G.mode==='menu'&&G.post);i++)await new Promise(r=>setTimeout(r,400));return G.mode"
MS=260000 node dev/on.mjs ro js "$(cat dev/host1.js)"; MS=260000 node dev/on.mjs ro js "$(cat dev/host2.js)" "$TEMP/rv/host.jpg"
