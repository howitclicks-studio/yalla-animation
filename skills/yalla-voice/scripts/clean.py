#!/usr/bin/env python3
"""clean.py <voice.(mp3|wav|m4a|ogg)> [out.mp3] [--max 0.30] [--lead 0.08]
Shortens every silence longer than --max seconds to --max. Never cuts inside a word: only the quiet middle of a pause is removed,
with a short crossfade. Needs ffmpeg and numpy only."""
import sys, os, subprocess as sp, numpy as np, argparse
A = argparse.ArgumentParser(); A.add_argument('src'); A.add_argument('out', nargs='?'); A.add_argument('--max', type=float, default=.30); A.add_argument('--lead', type=float, default=.08); a = A.parse_args()
SR = 48000; out = a.out or os.path.splitext(a.src)[0] + '_clean.mp3'
y = np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', a.src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout, np.float32).copy()
if not len(y): sys.exit('no sound found in ' + a.src)
w = SR // 100; n = len(y) // w; r = np.sqrt((y[:n*w].reshape(n, w).astype(np.float64)**2).mean(1)) + 1e-9
floor = np.percentile(r, 5); top = np.percentile(r, 92); th = max(floor * 2.2, top * .022, 2e-4)   # quiet means: near the room noise and far under the voice
loud = r > min(th, top * .08)
for i in range(1, n - 1):                                        # ignore single-frame clicks
    if loud[i] and not loud[i-1] and not loud[i+1]: loud[i] = False
idx = np.where(loud)[0]
if not len(idx): sys.exit('only silence found')
keep = []; PRE, POST = 5, 9                                       # 50 ms before a word and 90 ms after it always stay
runs = []; s = p = idx[0]
for i in idx[1:]:
    if i - p > 1: runs.append((s, p)); s = i
    p = i
runs.append((s, p)); cuts = []; mx = int(a.max * 100)
first = max(0, runs[0][0] - int(a.lead * 100)); last = min(n, runs[-1][1] + 1 + 25)
pos = first; removed = 0
for (s0, e0), (s1, e1) in zip(runs, runs[1:]):
    gap = s1 - e0 - 1
    if gap > mx:
        keepn = max(mx, PRE + POST); tail = max(POST, int(keepn * .62)); head = keepn - tail
        cuts.append((pos, e0 + 1 + tail)); pos = s1 - head; removed += gap - keepn
cuts.append((pos, last)); X = int(.008 * SR); res = np.zeros(0, np.float32)
for s, e in cuts:
    seg = y[s*w:e*w].copy()
    if len(res) and len(seg) > 2*X: k = np.linspace(0, 1, X, dtype=np.float32); res[-X:] = res[-X:] * (1 - k) + seg[:X] * k; seg = seg[X:]
    res = np.concatenate([res, seg])
sp.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '192k', out], input=res.astype(np.float32).tobytes(), check=True)
print(f'before {len(y)/SR:.2f} s | after {len(res)/SR:.2f} s | {len(cuts)-1} long pauses shortened to {a.max:.2f} s | saved as {out}')
