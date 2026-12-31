# films every shot of the third trailer. bash dev/shoot3.sh l|p
o=$1; WH=$([ $o = l ] && echo "1920 1080" || echo "1080 1920")
MS=90000 node dev/on.mjs f$o open "http://localhost:5231/?dev&art=real&q=6" $WH 1; MS=200000 node dev/on.mjs f$o js "for(let i=0;i<450&&!(window.G&&G.mode==='menu'&&G.post);i++)await new Promise(r=>setTimeout(r,400));await G.begin('free');for(let i=0;i<300&&G.mode!=='play';i++)await new Promise(r=>setTimeout(r,250));return G.mode"
node dev/film3.mjs shoot $o ${2:-aerial walk face village army queen minds mirror wings storm rama face2 draw giant eyes finish fly tree horse trident mace twin bow sun mindc liftm bolt counter mist sand whirl day title jat seag}
node dev/on.mjs f$o close
