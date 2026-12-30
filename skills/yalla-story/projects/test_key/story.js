// Test project for the Yalla pipeline: 4 Arabic lines, 5 shots, silent draft timing.
const Q = require('../../library/arab.js');
const { W, H, fig, view, majlis, cityNight, palmUp, key, INK, lerp, ramp, clamp, hash, glow, F, noise, text } = Q;
const { EXP, blink } = Q.C;
const DUR = 9.8, T = { find: 0, cu: 1.15, jad: 2.7, laugh: 5.6, dark: 7.2 };
const hand = (t, k = 1) => ({ sx: noise(t * .9, 1) * 5 * k, sy: noise(t * .8, 2) * 4 * k, roll: noise(t * .5, 3) * .004 * k });

function find(c, t) {
  const u = t - T.find;
  view(c, { x: 960, y: 540, z: lerp(1.0, 1.05, ramp(u, 0, 1.2)) }, c => {
    majlis(c, t, { time: 'night' });
    fig(c, 'jad', 1200, 1060, .92, { exp: 'soft', yaw: -.25, blink: blink(u, [.5]), bob: 2 * Math.sin(t * 2), armR: { hand: [175, -520], pose: 'open', bend: -1 } });
    fig(c, 'hero', 690, 1075, .88, { exp: 'shock', yaw: .22, blink: blink(u, [.7]), armL: { hand: [-160, -520], pose: 'open', bend: 1 } });
    key(c, 1361, 575, .5, { glow: .8, rot: -.25 });
  });
  F.motes(c, t, 18, '255,225,160', .35);
}
function cu(c, t) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#101a3e'); g.addColorStop(1, '#2a2a56');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  view(c, { x: 930, y: 660, z: lerp(1.0, 1.07, ramp(t - T.cu, 0, 1.5)), ...hand(t, .7) }, c => {
    palmUp(c, 900, 780, 1.1, 'hero');
    key(c, 900, 545, .85, { glow: 1, rot: -.2 + .04 * Math.sin(t * 2) });
  });
  F.motes(c, t, 20, '255,225,160', .4);
}
function jad(c, t) {
  const u = t - T.jad;
  majlis(c, t, { time: 'day', blur: 11 });
  view(c, { x: 960, y: 620, z: lerp(1.0, 1.05, ramp(u, 0, 2.9)), ...hand(t, .6) }, c => fig(c, 'jad', 980, 1400, 1.0, { exp: { ...EXP.soft, mo: .55 * Math.abs(Math.sin(t * 7)) }, yaw: -.12, tilt: .03 * Math.sin(t * 3), blink: blink(u, [.9, 2.1]), armR: { hand: [240, -560], pose: 'grip', bend: -1 } }));
  key(c, 1220, 845, .5, { glow: .45, rot: .5 });
}
function laugh(c, t) {
  const u = t - T.laugh;
  majlis(c, t, { time: 'day', blur: 13 });
  view(c, { x: 940, y: 600, z: lerp(1.0, 1.06, ramp(u, 0, 1.6)), ...hand(t, .6) }, c => fig(c, 'hero', 940, 1250, 1.05, { exp: { ...EXP.smile, mo: .6 * Math.abs(Math.sin(t * 8)), open: .1 }, blush: ramp(u, .2, .7), bob: -6 * Math.abs(Math.sin(t * 8)), blink: blink(u, [.4]) }));
  key(c, 1300, 1160, .42, { rot: .8 });
}
function dark(c, t) {
  const u = t - T.dark, cut = .12 + .8 * ramp(u, 0, 1.4);
  view(c, { x: 1000, y: 560, z: lerp(1.02, 1.08, ramp(u, 0, 2.6)), ...hand(t, .5) }, c => {
    cityNight(c, t, { on: x => (x < cut ? 0 : 1) });
    fig(c, 'hero', 1460, 1270, .72, { exp: 'shock', yaw: -.35, bodyYaw: -.55, blink: blink(u, [.6]) });
  });
}
const SHOTS = [[T.find, find], [T.cu, cu], [T.jad, jad], [T.laugh, laugh], [T.dark, dark]];
function draw(cv, c, f) { const t = f / 30; let s = SHOTS[0]; for (const q of SHOTS) if (t >= q[0] - 1e-6) s = q; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.clearRect(0, 0, W, H); s[1](c, t); F.grade(cv, c, f, s[2]); }
module.exports = { DUR, T, SHOTS, draw };
