MS=60000 node dev/on.mjs ro open "http://localhost:5231/?dev&q=${Q:-1}" 1100 620 1 >/dev/null
MS=100000 node dev/on.mjs ro js "$(cat dev/ready.js)"
bash dev/roc-try.sh
