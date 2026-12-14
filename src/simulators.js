import { WR_CHAMPIONS, WR_TARGETS } from './data.js';

function getThemeColors() {
  const light = document.documentElement.getAttribute('data-theme') === 'light';
  return {
    grid: light ? 'rgba(15, 45, 34, 0.09)' : 'rgba(148, 198, 173, 0.10)',
    axis: light ? '#466155' : '#8aa599',
    text: light ? '#0c1914' : '#ebf5ef',
    bgPanel: light ? 'rgba(255,255,255,0.85)' : 'rgba(6, 11, 14, 0.82)',
    emerald: light ? '#059669' : '#34d399',
    cyan: light ? '#0284c7' : '#38bdf8',
    amber: light ? '#d97706' : '#fbbf24',
    rose: light ? '#e11d48' : '#fb7185',
    violet: light ? '#7c3aed' : '#a78bfa',
  };
}

function setupCanvas(canvas) {
  if (!canvas) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(320, Math.floor(rect.width || canvas.clientWidth || 720));
  const h = Math.max(220, Math.floor(rect.height || 290));
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

// =========================================================================
// 1. PM2.5 FPGA Dual-EMA & x16 Pre-Update Bias Simulator
// =========================================================================
export function runPm25Sim(scenario, shiftS, qcGateEnabled) {
  const n = 42;
  const cams = [];
  const purple = [];
  const qcOk = [];
  const sma = [];
  const emaFast = [];
  const emaSlow = [];
  const fused = [];
  const biasHist = [];
  const alerts = [];

  let bX16 = 0; // integer x16 bias
  let fFast = 18;
  let fSlow = 18;
  let alertOn = false;
  const win = [];

  for (let t = 0; t < n; t++) {
    let cVal = 16 + Math.sin(t * 0.25) * 2.5;
    let pVal = cVal + 12 + Math.sin(t * 0.31) * 2;
    let isQcGood = true;

    if (scenario === 'spike') {
      if (t >= 14 && t <= 24) pVal += 42 * Math.exp(-Math.pow((t - 18) / 3.5, 2));
      if (t >= 16 && t <= 22) cVal += 10;
    } else if (scenario === 'qc_fail') {
      if (t >= 12 && t <= 20) pVal += 24;
      if (t >= 22 && t <= 29) {
        pVal = 145; // spike sensor artifact failing A/B check
        isQcGood = !qcGateEnabled;
      }
    } else if (scenario === 'hysteresis') {
      if (t >= 8 && t <= 27) pVal = 36 + Math.sin(t * 0.9) * 5;
      else pVal = 24 + Math.sin(t * 0.5) * 2;
    } else {
      // 415h style drift benchmark
      pVal = 22 + 18 * Math.sin(t * 0.16) + (t > 18 ? 14 : 0);
      cVal = 14 + 5 * Math.sin(t * 0.14);
    }

    cams.push(cVal);
    purple.push(pVal);
    qcOk.push(isQcGood);

    // Causal pre-update fusion in x16 integer arithmetic
    const pCX16 = Math.round(cVal * 16);
    const pPX16 = Math.round(pVal * 16);
    const pFX16 = Math.max(0, Math.min(8000, pCX16 + bX16));
    const fusedVal = pFX16 / 16;
    fused.push(fusedVal);
    biasHist.push(bX16 / 16);

    // Hysteresis threshold (566 x16 = 35.375, 512 x16 = 32.0)
    if (pFX16 >= 566) alertOn = true;
    else if (pFX16 <= 512) alertOn = false;
    alerts.push(alertOn);

    // Post-output bias update: b[t+1] = b[t] + ((d[t] - b[t]) >> S)
    if (isQcGood) {
      const dX16 = pPX16 - pCX16;
      const err = dX16 - bX16;
      bX16 = Math.max(-2048, Math.min(2048, bX16 + (err >> shiftS)));
    }

    // SMA(5) & Dual EMA comparison on PurpleAir
    win.push(pVal);
    if (win.length > 5) win.shift();
    sma.push(win.reduce((a, b) => a + b, 0) / win.length);
    fFast = t === 0 ? pVal : 0.45 * pVal + 0.55 * fFast;
    fSlow = t === 0 ? pVal : 0.10 * pVal + 0.90 * fSlow;
    emaFast.push(fFast);
    emaSlow.push(fSlow);
  }

  return { cams, purple, qcOk, sma, emaFast, emaSlow, fused, biasHist, alerts };
}

export function drawPm25Chart(canvas, sim, mode) {
  const sc = setupCanvas(canvas);
  if (!sc) return;
  const { ctx, w, h } = sc;
  const c = getThemeColors();
  const pad = { l: 48, r: 16, t: 20, b: 28 };
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;

  const allVals = mode === 'dual_ema'
    ? [...sim.purple, ...sim.sma, ...sim.emaFast, ...sim.emaSlow]
    : [...sim.cams, ...sim.purple, ...sim.fused];
  const maxV = Math.max(60, Math.ceil(Math.max(...allVals) * 1.12));

  const xAt = (i) => pad.l + (i / (sim.cams.length - 1)) * pw;
  const yAt = (v) => pad.t + ph - (v / maxV) * ph;

  // Grid & Alert threshold band (35.375 / 32)
  ctx.strokeStyle = c.grid;
  ctx.lineWidth = 1;
  ctx.font = '11px JetBrains Mono, monospace';
  ctx.fillStyle = c.axis;
  for (let i = 0; i <= 4; i++) {
    const val = (maxV * i) / 4;
    const y = yAt(val);
    ctx.beginPath();
    ctx.moveTo(pad.l, y);
    ctx.lineTo(w - pad.r, y);
    ctx.stroke();
    ctx.fillText(val.toFixed(0), 8, y + 4);
  }

  // Threshold 35.375 dashed line
  const yWarn = yAt(35.375);
  ctx.save();
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = c.amber;
  ctx.beginPath();
  ctx.moveTo(pad.l, yWarn);
  ctx.lineTo(w - pad.r, yWarn);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = c.amber;
  ctx.fillText('Alert >= 35.4 ug/m3', pad.l + 6, yWarn - 5);

  const drawLine = (arr, color, width = 2.4, dashed = false) => {
    ctx.save();
    if (dashed) ctx.setLineDash([4, 4]);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    arr.forEach((v, i) => {
      const x = xAt(i);
      const y = yAt(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();
  };

  if (mode === 'dual_ema') {
    drawLine(sim.purple, c.rose, 2, true);
    drawLine(sim.sma, c.amber, 2.2);
    drawLine(sim.emaFast, c.emerald, 2.6);
    drawLine(sim.emaSlow, c.cyan, 2.4);
  } else {
    drawLine(sim.cams, c.axis, 2, true);
    drawLine(sim.purple, c.rose, 1.8);
    drawLine(sim.fused, c.emerald, 3.0);
    // Mark QC fail points
    sim.qcOk.forEach((ok, i) => {
      if (!ok) {
        ctx.fillStyle = c.amber;
        ctx.beginPath();
        ctx.arc(xAt(i), yAt(sim.purple[i]), 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }
}

// =========================================================================
// 2. SmartT Fleet Fuel Telemetry Simulator
// =========================================================================
export function runSmarttSim(scenario) {
  const n = 40;
  const rawPct = [];
  const filteredPct = [];
  const speed = [];
  const events = [];
  let ema = 68;
  const buf = [];

  for (let t = 0; t < n; t++) {
    let base = 68 - t * 0.14;
    let spd = 48 + Math.sin(t * 0.4) * 12;
    let noise = Math.sin(t * 1.9) * 1.1;

    if (scenario === 'slosh') {
      noise = Math.sin(t * 2.4) * 5.8 + (t % 7 === 0 ? 6.5 : 0);
      spd = 55 + Math.cos(t * 0.6) * 18;
    } else if (scenario === 'refuel') {
      if (t >= 12 && t <= 16) spd = 0;
      if (t >= 14) base += Math.min(26, (t - 13) * 8.5);
    } else if (scenario === 'drop') {
      if (t >= 15 && t <= 19) spd = 0;
      if (t >= 17) base -= Math.min(22, (t - 16) * 11);
    }

    const raw = Math.max(5, Math.min(99, base + noise));
    rawPct.push(raw);
    speed.push(Math.max(0, Math.round(spd)));

    // Median(3) + EMA(0.28)
    buf.push(raw);
    if (buf.length > 3) buf.shift();
    const sorted = [...buf].sort((a, b) => a - b);
    const med = sorted[Math.floor(sorted.length / 2)];
    ema = t === 0 ? med : 0.28 * med + 0.72 * ema;
    filteredPct.push(ema);

    if (t > 2) {
      const delta = filteredPct[t] - filteredPct[t - 2];
      if (delta > 6 && speed[t] <= 3) {
        events.push({ t, type: 'REFUEL', label: 'Nạp nhiên liệu hợp lệ (Xe dừng, mức tăng ổn định)' });
      } else if (delta < -6 && speed[t] <= 3) {
        events.push({ t, type: 'ALERT', label: 'Cảnh báo tụt nhiên liệu bất thường khi dừng xe!' });
      }
    }
  }

  return { rawPct, filteredPct, speed, events };
}

export function drawSmarttChart(canvas, sim) {
  const sc = setupCanvas(canvas);
  if (!sc) return;
  const { ctx, w, h } = sc;
  const c = getThemeColors();
  const pad = { l: 44, r: 16, t: 18, b: 26 };
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;

  const xAt = (i) => pad.l + (i / (sim.rawPct.length - 1)) * pw;
  const yAt = (v) => pad.t + ph - (v / 100) * ph;

  ctx.strokeStyle = c.grid;
  ctx.font = '11px JetBrains Mono, monospace';
  ctx.fillStyle = c.axis;
  for (let p = 0; p <= 100; p += 25) {
    const y = yAt(p);
    ctx.beginPath();
    ctx.moveTo(pad.l, y);
    ctx.lineTo(w - pad.r, y);
    ctx.stroke();
    ctx.fillText(p + '%', 6, y + 4);
  }

  // Raw noisy line
  ctx.save();
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = c.amber;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  sim.rawPct.forEach((v, i) => (i === 0 ? ctx.moveTo(xAt(i), yAt(v)) : ctx.lineTo(xAt(i), yAt(v))));
  ctx.stroke();
  ctx.restore();

  // Filtered stabilized curve
  ctx.strokeStyle = c.cyan;
  ctx.lineWidth = 3;
  ctx.beginPath();
  sim.filteredPct.forEach((v, i) => (i === 0 ? ctx.moveTo(xAt(i), yAt(v)) : ctx.lineTo(xAt(i), yAt(v))));
  ctx.stroke();

  // Event markers
  sim.events.forEach((ev) => {
    ctx.fillStyle = ev.type === 'ALERT' ? c.rose : c.emerald;
    ctx.beginPath();
    ctx.arc(xAt(ev.t), yAt(sim.filteredPct[ev.t]), 5, 0, Math.PI * 2);
    ctx.fill();
  });
}

// =========================================================================
// 3. Edge Vibration Monitor (CE339) Simulator
// =========================================================================
export function runVibrationSim(mode, phaseOffset, noiseGain) {
  const N = 128;
  const samples = [];
  let sumSq = 0;
  let absPeak = 0;

  for (let i = 0; i < N; i++) {
    const t = i / 200; // 200 Hz effective display window
    let val = Math.sin(2 * Math.PI * 12 * t + phaseOffset) * 0.08;
    if (mode === 'imbalance') {
      val += Math.sin(2 * Math.PI * 25 * t + phaseOffset) * 0.55;
      val += Math.sin(2 * Math.PI * 50 * t + phaseOffset) * 0.12;
    } else if (mode === 'loose') {
      val += Math.sin(2 * Math.PI * 25 * t + phaseOffset) * 0.24;
      val += Math.sin(2 * Math.PI * 50 * t + phaseOffset * 1.4) * 0.62;
      if (i % 19 === 0) val += 0.45 * Math.cos(phaseOffset + i);
    }
    val += Math.sin(i * 1.7 + phaseOffset * 2) * (0.04 * noiseGain);
    samples.push(val);
    sumSq += val * val;
    absPeak = Math.max(absPeak, Math.abs(val));
  }

  const rms = Math.sqrt(sumSq / N);
  const crest = rms > 0 ? absPeak / rms : 0;

  // Compute DFT magnitude for bands 20-30 Hz and 45-55 Hz
  const bands = [];
  let p1x = 0;
  let p2x = 0;
  for (let f = 5; f <= 80; f += 5) {
    let re = 0;
    let im = 0;
    for (let i = 0; i < N; i++) {
      const ang = (2 * Math.PI * f * i) / 200;
      re += samples[i] * Math.cos(ang);
      im -= samples[i] * Math.sin(ang);
    }
    const power = (re * re + im * im) / (N * N);
    bands.push({ f, power });
    if (f >= 20 && f <= 30) p1x += power;
    if (f >= 45 && f <= 55) p2x += power;
  }

  return { samples, rms, absPeak, crest, p1x, p2x, bands };
}

export function drawVibrationChart(canvas, sim, viewMode) {
  const sc = setupCanvas(canvas);
  if (!sc) return;
  const { ctx, w, h } = sc;
  const c = getThemeColors();
  const pad = { l: 48, r: 16, t: 18, b: 28 };
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;

  ctx.strokeStyle = c.grid;
  ctx.font = '11px JetBrains Mono, monospace';
  ctx.fillStyle = c.axis;

  if (viewMode === 'fft') {
    const maxP = Math.max(0.05, ...sim.bands.map((b) => b.power)) * 1.15;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + ph - (i / 4) * ph;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.stroke();
      ctx.fillText(((maxP * i) / 4).toFixed(3), 4, y + 4);
    }
    const barW = Math.max(10, pw / sim.bands.length - 6);
    sim.bands.forEach((b, idx) => {
      const x = pad.l + idx * (pw / sim.bands.length) + 3;
      const bh = (b.power / maxP) * ph;
      const y = pad.t + ph - bh;
      const inBand = (b.f >= 20 && b.f <= 30) || (b.f >= 45 && b.f <= 55);
      ctx.fillStyle = b.f >= 45 && b.f <= 55 ? c.rose : b.f >= 20 && b.f <= 30 ? c.amber : c.cyan;
      ctx.fillRect(x, y, barW, bh);
      if (inBand || idx % 2 === 0) {
        ctx.fillStyle = c.axis;
        ctx.fillText(b.f + 'Hz', x, h - 8);
      }
    });
  } else {
    const maxA = Math.max(0.8, sim.absPeak * 1.2);
    const yMid = pad.t + ph / 2;
    for (let k = -2; k <= 2; k++) {
      const y = yMid - (k / 2) * (ph / 2);
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.stroke();
      ctx.fillText(((maxA * k) / 2).toFixed(2) + 'g', 4, y + 4);
    }
    ctx.strokeStyle = c.emerald;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    sim.samples.forEach((v, i) => {
      const x = pad.l + (i / (sim.samples.length - 1)) * pw;
      const y = yMid - (v / maxA) * (ph / 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
}

// =========================================================================
// 4. Wild Rift 7.3f DPS Simulator (Crit 200%/230%, AS cap 3.00/s)
// =========================================================================
export function calcWildRiftDps(champKey, level, targetKey) {
  const ch = WR_CHAMPIONS[champKey];
  const tgt = WR_TARGETS[targetKey];
  if (!ch || !tgt) return null;

  const computeForBuild = (b, lvl) => {
    const scale = 0.35 + (lvl / 15) * 0.65;
    const lvlDelta = lvl - 1;
    const totalAd = ch.baseAd + ch.adPerLvl * lvlDelta + b.ad * scale;
    const totalAp = (b.ap || 0) * scale;
    const bonusAsPct = ch.asPerLvl * lvlDelta * 100 + (b.asPct || 0) * scale;
    const as = Math.min(3.0, ch.baseAs * (1 + bonusAsPct / 100));

    const critChance = Math.min(1, ((b.critPct || 0) * scale) / 100);
    const critMult = 2.0 + (b.critBonus || 0); // Patch 7.3f base crit 200%

    const effArmor = Math.max(0, tgt.armor * (1 - (b.arPenPct || 0) * scale) - (b.flatPen || 0) * scale);
    const physMit = 100 / (100 + effArmor);
    const effMr = Math.max(0, tgt.mr - (ch.dmgType === 'AP' ? (b.flatPen || 0) * scale : 0));
    const magMit = 100 / (100 + effMr);

    const avgAaRaw = totalAd * (1 + critChance * (critMult - 1));
    const aaDps = avgAaRaw * as * physMit;
    const onHitDps = (b.onHit || 0) * scale * as * physMit;
    const spellDps = (ch.dmgType === 'AP'
      ? (130 + totalAp * 0.85) * magMit + tgt.hp * (b.burnPct || 0) * scale * magMit
      : (totalAd * 0.55 + (b.sheenAd || 0) * ch.baseAd * 0.5 * scale) * physMit);

    const total = Math.round(aaDps + onHitDps + spellDps);
    return {
      total,
      as: as.toFixed(2),
      critPct: Math.round(critChance * 100),
      critMultPct: Math.round(critMult * 100),
      ad: Math.round(totalAd),
      ap: Math.round(totalAp),
    };
  };

  const curveA = [];
  const curveB = [];
  for (let l = 1; l <= 15; l++) {
    curveA.push(computeForBuild(ch.buildA, l).total);
    curveB.push(computeForBuild(ch.buildB, l).total);
  }

  return {
    nowA: computeForBuild(ch.buildA, level),
    nowB: computeForBuild(ch.buildB, level),
    curveA,
    curveB,
  };
}

export function drawWrDpsChart(canvas, sim, level) {
  const sc = setupCanvas(canvas);
  if (!sc || !sim) return;
  const { ctx, w, h } = sc;
  const c = getThemeColors();
  const pad = { l: 50, r: 16, t: 18, b: 28 };
  const pw = w - pad.l - pad.r;
  const ph = h - pad.t - pad.b;

  const maxDps = Math.max(400, ...sim.curveA, ...sim.curveB) * 1.12;
  const xAt = (idx) => pad.l + (idx / 14) * pw;
  const yAt = (v) => pad.t + ph - (v / maxDps) * ph;

  ctx.strokeStyle = c.grid;
  ctx.font = '11px JetBrains Mono, monospace';
  ctx.fillStyle = c.axis;
  for (let i = 0; i <= 4; i++) {
    const val = (maxDps * i) / 4;
    const y = yAt(val);
    ctx.beginPath();
    ctx.moveTo(pad.l, y);
    ctx.lineTo(w - pad.r, y);
    ctx.stroke();
    ctx.fillText(Math.round(val) + '', 6, y + 4);
  }
  [1, 5, 9, 13, 15].forEach((lv) => {
    ctx.fillText('Lv' + lv, xAt(lv - 1) - 10, h - 8);
  });

  // Current level marker
  const lx = xAt(level - 1);
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = c.amber;
  ctx.beginPath();
  ctx.moveTo(lx, pad.t);
  ctx.lineTo(lx, pad.t + ph);
  ctx.stroke();
  ctx.restore();

  const plot = (arr, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    arr.forEach((v, i) => (i === 0 ? ctx.moveTo(xAt(i), yAt(v)) : ctx.lineTo(xAt(i), yAt(v))));
    ctx.stroke();
  };
  plot(sim.curveA, c.emerald);
  plot(sim.curveB, c.cyan);
}

// =========================================================================
// 5. RISC-V RV32I 5-Stage Pipeline & MOESI State Machine
// =========================================================================
export const RV32I_PROGRAM = [
  'LW   x1, 0(x2)',
  'ADD  x3, x1, x4',
  'SUB  x5, x3, x6',
  'SW   x5, 4(x2)',
  'BEQ  x5, x0, LOOP',
];

export function computePipelineCycle(cycle, forwardingEnabled) {
  // Trace execution with or without forwarding
  // With forwarding: 1 load-use stall after LW -> ADD; ADD -> SUB forwards EX/MEM
  // Without forwarding: 2 stalls after LW->ADD, 2 stalls after ADD->SUB
  const timeline = [];
  let pc = 0;
  const stages = [null, null, null, null, null]; // IF, ID, EX, MEM, WB
  let note = 'Nhịp xung nhịp bình thường';

  for (let cy = 0; cy <= cycle; cy++) {
    // Advance MEM -> WB, EX -> MEM
    stages[4] = stages[3];
    stages[3] = stages[2];

    const idInst = stages[1];
    const exInst = stages[2];
    const memInst = stages[3];

    let stall = false;
    note = 'Pipeline chạy thông suốt 1 IPC';

    if (idInst === 1 && exInst === 0) {
      // Load-use hazard: LW x1 followed by ADD x3, x1, x4
      stall = true;
      note = 'LOAD-USE HAZARD: Chèn 1 bubble NOP tại EX vì LW x1 chỉ có dữ liệu ở cuối MEM';
    } else if (!forwardingEnabled && ((idInst === 2 && (exInst === 1 || memInst === 1)) || (idInst === 1 && memInst === 0))) {
      stall = true;
      note = 'DATA HAZARD (Tắt Forwarding): Stall chờ kết quả ghi về WB';
    } else if (forwardingEnabled && exInst === 2 && memInst === 1) {
      note = 'FORWARDING EX/MEM → EX: Chuyển trực tiếp x3 từ ADD sang SUB (0 stall!)';
    } else if (forwardingEnabled && exInst === 1 && stages[4] === 0) {
      note = 'FORWARDING MEM/WB → EX: Chuyển x1 từ LW sang ADD sau 1 chu kỳ stall';
    }

    if (stall) {
      stages[2] = 'NOP';
    } else {
      stages[2] = stages[1];
      stages[1] = stages[0];
      stages[0] = pc < RV32I_PROGRAM.length ? pc++ : null;
    }

    timeline.push({ cy, stages: [...stages], note, stall });
  }

  return timeline[timeline.length - 1];
}
