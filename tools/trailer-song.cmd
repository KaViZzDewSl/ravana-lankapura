@echo off
rem Drop your song file (mp3, m4a, wav, mp4) on this file. It goes under the voices of both trailers.
setlocal
if "%~1"=="" (echo Drag your song file onto this file. & pause & exit /b 1)
set D=%~dp0..\trailer
set AT=0
set /p AT=Song starts from which second? (Enter = 0): 
for %%N in (landscape portrait) do (
  echo Making %%N ...
  ffmpeg -v error -y -i "%D%\ravana-trailer-%%N-voice-only.mp4" -ss %AT% -stream_loop -1 -i "%~1" -filter_complex "[0:a]asplit[a][b];[1:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-15:TP=-2,aresample=48000,atrim=0:69.6,afade=t=in:d=0.4,afade=t=out:st=67.4:d=2.2[m];[m][a]sidechaincompress=threshold=.02:ratio=5:attack=30:release=420[d];[d][b]amix=inputs=2:normalize=0:duration=first,alimiter=limit=.89[o]" -map 0:v -map "[o]" -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart "%D%\ravana-trailer-%%N-my-song.mp4"
)
echo Done. Look in the trailer folder for the files ending in my-song.
if not defined NOPAUSE pause
