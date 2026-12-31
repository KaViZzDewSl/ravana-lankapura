# the trailer's sound: his voice over the music (mix.wav), and the voice alone for use with another song (voice.wav)
T="$TEMP/rv/tr"; V=dist/v; I=(-i "$T/music.wav"); F=""; M=""; n=1
for q in p1:1200:n p4:8300:n t0:13900:r f0:16000:r d1:20500:n d2:24400:r v5:36900:r; do IFS=: read k ms who <<<"$q"; I+=(-i "$V/si-$k.mp3"); F+="[$n]aresample=44100,aformat=channel_layouts=stereo,loudnorm=I=-15:TP=-2,aresample=44100,asetpts=N/SR/TB,adelay=$ms|$ms,asetpts=N/SR/TB[v$n];"; M+="[v$n]"; n=$((n+1)); done
F+="${M}amix=inputs=$((n-1)):duration=longest:normalize=0,apad=whole_dur=47.6,atrim=0:47.6,asplit=3[a][b][vo];[0]acompressor=threshold=.16:ratio=3:attack=8:release=220:makeup=1.7,volume=enable='gte(t,42.15)':volume=.72[mu];[mu][a]sidechaincompress=threshold=.02:ratio=5:attack=30:release=420[d];[d][b]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1:LRA=11,aresample=44100[o]"
ffmpeg -v error -y "${I[@]}" -filter_complex "$F" -map "[o]" "$T/mix.wav" -map "[vo]" "$T/voice.wav"
