// @ts-nocheck
/* eslint-disable */
// Calm sounds for the baby made live with Web Audio (no files). Web only: on phones these do nothing for now.
// calm sounds for the baby, made live with Web Audio (no files): rain, waves, fan, heartbeat, soft shhh
function stopNoise() {
  const n = window.__noise; window.__noise = null;
  if (!n) return;
  clearTimeout(n.timer); clearInterval(n.beat);
  try { n.master.gain.setTargetAtTime(0, n.ctx.currentTime, 0.3); } catch (e) {}
  setTimeout(() => { n.nodes.forEach(x => { try { x.stop ? x.stop() : null; } catch (e) {} try { x.disconnect(); } catch (e) {} }); }, 1200);
}
function startNoise(kind, onAutoStop) {
  stopNoise();
  let ctx;
  try { ctx = window.__nCtx || (window.__nCtx = new (window.AudioContext || window.webkitAudioContext)()); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { return; }
  const nodes = [];
  const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination); nodes.push(master);
  master.gain.setTargetAtTime(0.22, ctx.currentTime, 0.8); // fades in, kept soft
  const noise = color => {
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0, b = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (color === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else if (color === 'pink') { b[0] = 0.99886 * b[0] + w * 0.0555179; b[1] = 0.99332 * b[1] + w * 0.0750759; b[2] = 0.969 * b[2] + w * 0.153852; b[3] = 0.8665 * b[3] + w * 0.3104856; b[4] = 0.55 * b[4] + w * 0.5329522; b[5] = -0.7616 * b[5] - w * 0.016898; d[i] = (b[0] + b[1] + b[2] + b[3] + b[4] + b[5] + b[6] + w * 0.5362) * 0.11; b[6] = w * 0.115926; }
      else d[i] = w * 0.5;
    }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.start(); nodes.push(src); return src;
  };
  const filt = (type, freq, q) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (q) f.Q.value = q; nodes.push(f); return f; };
  const lfo = (rate, depth, target, base) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(target); if (base != null) target.value = base; o.start(); nodes.push(o, g); };
  let beat = null;
  if (kind === 0) { // rain: pink noise, bright and steady
    const g = ctx.createGain(); g.gain.value = 0.9; nodes.push(g);
    noise('pink').connect(filt('highpass', 400)).connect(filt('lowpass', 7000)).connect(g).connect(master);
  } else if (kind === 1) { // sea waves: deep noise that swells and falls every ~8 seconds
    const g = ctx.createGain(); nodes.push(g); const lp = filt('lowpass', 700);
    noise('brown').connect(lp).connect(g).connect(master);
    lfo(0.12, 0.45, g.gain, 0.55); lfo(0.12, 450, lp.frequency, 800);
  } else if (kind === 2) { // fan: low steady hum of noise
    noise('brown').connect(filt('lowpass', 500)).connect(master);
  } else if (kind === 3) { // heartbeat: soft low double thump, about 70 a minute
    const thump = t => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.6, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22); o.connect(g).connect(master); o.start(t); o.stop(t + 0.25); };
    const tick = () => { const t = ctx.currentTime + 0.05; thump(t); thump(t + 0.28); };
    tick(); beat = setInterval(tick, 860);
  } else { // soft shhh: hushed noise that comes and goes slowly, like a mother's shushing
    const g = ctx.createGain(); nodes.push(g);
    noise('white').connect(filt('bandpass', 3200, 0.8)).connect(filt('lowpass', 6000)).connect(g).connect(master);
    lfo(0.4, 0.35, g.gain, 0.45);
  }
  // stops by itself after 30 minutes
  const timer = setTimeout(() => { stopNoise(); if (onAutoStop) onAutoStop(); }, 30 * 60000);
  window.__noise = { ctx, master, nodes, timer, beat };
}
export { startNoise, stopNoise };
