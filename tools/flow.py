# Puts the videos and paintings from a Google Flow zip into the game: python tools/flow.py <zip>
import sys, zipfile, tempfile, subprocess, os
VID = {'King_standing_in_wind': 'v0', 'Sleeping_king_breathing': 'v1', 'King_opening_eyes': 'v2', 'King_looks_over_land': 'v3'}
PIC = {'Ravana_looking_over_land': ['v0', '22'], 'Ravana_writing': ['23'], 'Ravana_walking_and_Rama': ['24'], 'Ravana_sleeping_in_cave': ['v1']}
ff = lambda *a: subprocess.run(['ffmpeg', '-y', '-v', 'error', *a], check=True)
t = tempfile.mkdtemp(); z = zipfile.ZipFile(sys.argv[1])
for n in z.namelist():
    b = os.path.basename(n).replace(' ', '_')
    for k, v in VID.items():
        if b.startswith(k) and b.endswith('.mp4'):
            f = z.extract(n, t); ff('-i', f, '-an', '-c:v', 'libx264', '-crf', '21', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'dist/p/{v}.mp4')
            if v == 'v3': ff('-i', f, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '88', 'dist/p/v3.webp')
            print(b, '->', v)
    for k, vs in PIC.items():
        if b.startswith(k) and b.lower().endswith(('.jpg', '.jpeg', '.png')):
            f = z.extract(n, t)
            for v in vs: ff('-i', f, '-c:v', 'libwebp', '-quality', '90', f'dist/p/{v}.webp')
            print(b, '->', vs)
