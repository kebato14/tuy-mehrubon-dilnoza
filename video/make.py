# Собирает ролик 1080×1920: сцены (фото + наезд + текст), озвучка, музыка.
import subprocess, wave, os, sys
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build')
VD = sys.argv[1] if len(sys.argv) > 1 else 'v'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'tuy-mehrubon-dilnoza-davatnoma.mp4'
FPS, XF, PAD = 30, 0.7, 1.0
def dur(p):
    with wave.open(p) as w: return w.getnframes() / w.getframerate()
V = [dur(f'{B}/{VD}/v{i}.wav') for i in range(1, 8)]
L = [V[i] + PAD + (1.2 if i == 0 else 0) + (3.0 if i == 6 else 0) for i in range(7)]
L = [max(l, 3.2) for l in L]
starts = []; t = 0
for i, l in enumerate(L): starts.append(t); t += l - XF
total = t + XF
def run(a): subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
for i, l in enumerate(L, 1):
    n = int(l * FPS) + 1
    z = f"1+0.10*on/{n}" if i % 2 else f"1.10-0.10*on/{n}"
    run(['ffmpeg', '-y', '-loop', '1', '-i', f'{B}/bg{i}.jpg', '-loop', '1', '-i', f'{B}/ov{i}.png', '-filter_complex',
         f"[0]scale=3240:5760,zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s=1080x1920:fps={FPS},format=yuv420p[bg];"
         f"[1]format=rgba,fade=in:st=0.35:d=0.9:alpha=1[ov];[bg][ov]overlay=0:0:shortest=1,format=yuv420p",
         '-t', f'{l:.3f}', '-r', str(FPS), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', f'{B}/s{i}.mp4'])
    print('scene', i, round(l, 2), flush=True)
# склейка с переходами
inp = sum([['-i', f'{B}/s{i}.mp4'] for i in range(1, 8)], [])
fc, last, off = '', '[0]', 0
for i in range(1, 7):
    off += L[i - 1] - XF
    fc += f"{last}[{i}]xfade=transition=fade:duration={XF}:offset={off:.3f}[x{i}];"; last = f'[x{i}]'
fc += f"{last}fade=in:st=0:d=0.8,fade=out:st={total - 1.2:.3f}:d=1.2[v];"
# звук: голос по сценам + музыка
ai = len(inp) // 2
inp += ['-i', os.path.join(B, '..', '..', 'public', 'audio', 'dutar.m4a')]
for i in range(7): inp += ['-i', f'{B}/{VD}/v{i + 1}.wav']
vo = []
for i in range(7):
    d = int((starts[i] + 0.45 + (1.2 if i == 0 else 0)) * 1000)
    fc += f"[{ai + 1 + i}]aresample=48000,volume=1.0,adelay={d}|{d}[a{i}];"; vo.append(f'[a{i}]')
fc += f"{''.join(vo)}amix=inputs=7:normalize=0,pan=stereo|c0=c0|c1=c0[voice];"
fc += f"[{ai}]atrim=0:{total:.3f},volume=0.16,afade=in:d=1.5,afade=out:st={total - 2.5:.3f}:d=2.5[mus];"
fc += "[voice][mus]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]"
out = os.path.join(B, '..', OUT)
run(['ffmpeg', '-y', *inp, '-filter_complex', fc, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
     '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-t', f'{total:.3f}', out])
print('ok', round(total, 1), 's', out)
