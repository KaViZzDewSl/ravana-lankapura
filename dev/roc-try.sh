MS=110000 node dev/on.mjs ro js "G.tick=()=>{};window.FAST='${FAST:-}'*1;window.EV=${EV:-55};$(cat dev/roc-try.js)" "$TEMP/rv/roc.jpg"
