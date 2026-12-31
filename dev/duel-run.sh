MS=60000 node dev/on.mjs ro open "http://localhost:5231/?dev&q=${Q:-1}" 1100 620 1 >/dev/null
MS=100000 node dev/on.mjs ro js "$(cat dev/ready.js)"
MS=125000 node dev/on.mjs ro js "G.tick=()=>{};window.FAST=${FAST:-0};$(cat dev/duel-try.js)" "$TEMP/rv/duel.jpg"
