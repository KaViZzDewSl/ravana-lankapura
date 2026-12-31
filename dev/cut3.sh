# bash dev/cut2.sh l|p si|en [parts, such as "0 1"]: draws the film in parts of 23.2 s side by side, joins them, adds the sound
while [ -f "$TEMP/rv/hold3" ]; do sleep 5; done
o=$1; g=${2:-si}; e=; [ $g = en ] && e=-en; T="$TEMP/rv/tr3"; n=ravana-trailer$e-$([ $o = l ] && echo landscape || echo portrait); A=(0 23.2 46.4 69.6)
for i in ${3:-0 1 2}; do TL=$g node dev/film3.mjs cut $o ${A[$i]} ${A[$((i+1))]} "$T/c$e-$o-$i.mp4" & done; wait
printf "file 'c$e-$o-0.mp4'\nfile 'c$e-$o-1.mp4'\nfile 'c$e-$o-2.mp4'\n" > "$T/c$e-$o.txt"
for k in "mix2:" "voice2:-voice-only"; do ffmpeg -v error -y -f concat -safe 0 -i "$T/c$e-$o.txt" -i "$TEMP/rv/tr/${k%%:*}$e.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$T/$n${k#*:}.mp4"; done; ls -la "$T/$n"*
