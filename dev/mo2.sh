# opens a fresh test page and readies the helpers
MS=90000 node dev/on.mjs ro open "http://localhost:5231/?dev&art=real&q=${Q:-1}" ${WH:-960 540 1}; MS=150000 node dev/on.mjs ro js "for(let i=0;i<340&&!(window.G&&G.mode==='menu'&&G.post);i++)await new Promise(r=>setTimeout(r,400));return G.mode"; MS=30000 node dev/on.mjs ro js "$(cat dev/mar1.js)"
