MS=60000 node dev/on.mjs ro open "http://localhost:5231/?dev&q=${Q:-1}" 1100 620 1 
MS=100000 node dev/on.mjs ro js "$(cat dev/ready.js)"
MS=110000 node dev/on.mjs ro js "window.SPOTS=$1;$(cat dev/land-try.js)" "$TEMP/rv/land.jpg"
