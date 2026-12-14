import {
  PROFILE,
  PROJECTS,
  PM25_S_TABLE,
  PM25_APB_REGS,
  WR_BOT_COMBOS,
  WR_JUNGLE_CLEAR,
  WR_CHAMPIONS,
  WR_TARGETS,
} from './data.js';
import {
  runPm25Sim,
  drawPm25Chart,
  runSmarttSim,
  drawSmarttChart,
  runVibrationSim,
  drawVibrationChart,
  calcWildRiftDps,
  drawWrDpsChart,
  RV32I_PROGRAM,
  computePipelineCycle,
} from './simulators.js';

const state = {
  tab: 'hub',
  lang: localStorage.getItem('gyb_lang') || 'vi',
  theme: localStorage.getItem('gyb_theme') || 'dark',
  projectFilter: 'all',
  pm25Mode: 'fusion',
  pm25Scenario: 'qc_fail',
  pm25ShiftS: 3,
  pm25QcGate: true,
  pm25ActiveReg: '0x18',
  smarttVehicle: 'XE-01 · Thủ Đức',
  smarttScenario: 'slosh',
  vibMode: 'imbalance',
  vibView: 'time',
  vibRunning: true,
  vibPhase: 0,
  vibNoise: 1.0,
  wrChamp: 'lucian',
  wrTarget: 'bruiser',
  wrLevel: 13,
  rvCycle: 2,
  rvForwarding: true,
  moesiCores: ['I', 'I', 'I', 'I'],
  moesiDir: 'UN',
  moesiOwner: '-',
  moesiLog: ['[INIT] Cache line 0x0040: tất cả 4 core ở trạng thái I (Invalid), Directory = UN'],
};

const I18N = {
  vi: {
    navHub: 'Hub & CV',
    navPm25: 'PM2.5 FPGA',
    navSmartt: 'SmartT Fleet',
    navVib: 'Vibration FFT',
    navWr: 'Wild Rift 7.3f',
    navSilicon: 'Silicon & Labs',
    heroBadge: 'greenyb.cv • Kỹ sư Máy tính UIT K23 • Dự kiến 2027',
    heroTitlePrefix: 'Từ ',
    heroTitleAccent: 'RTL Silicon đến Edge IoT & Web Labs',
    heroLead:
      'Không gian tổng hợp hồ sơ kỹ thuật, các hệ thống phần cứng/nhúng và những ứng dụng web tương tác đã được nâng cấp & hợp nhất từ các dự án của Trần Minh Nhật (GreeenyB).',
    btnExplore: 'Khám phá Labs tương tác',
    btnPrintCv: 'Xuất / In Harvard CV',
    secProjectsEyebrow: 'Dự án & Năng lực đã kiểm chứng',
    secProjectsTitle: 'Hệ sinh thái công trình phần cứng, nhúng & phần mềm',
    secCourseEyebrow: 'Nền tảng học thuật UIT',
    secCourseTitle: 'Bảng điểm chuyên ngành & Kỹ năng cốt lõi',
  },
  en: {
    navHub: 'Hub & CV',
    navPm25: 'PM2.5 FPGA',
    navSmartt: 'SmartT Fleet',
    navVib: 'Vibration FFT',
    navWr: 'Wild Rift 7.3f',
    navSilicon: 'Silicon & Labs',
    heroBadge: 'greenyb.cv • UIT Computer Engineering • Expected 2027',
    heroTitlePrefix: 'From ',
    heroTitleAccent: 'RTL Silicon to Edge IoT & Web Labs',
    heroLead:
      'Unified interactive engineering portfolio and upgraded project sandboxes built by Trần Minh Nhật (GreeenyB) — spanning Verilog RTL, VLSI, Embedded Firmware, and modern Web tools.',
    btnExplore: 'Explore Interactive Labs',
    btnPrintCv: 'Export / Print Harvard CV',
    secProjectsEyebrow: 'Verified Engineering Portfolio',
    secProjectsTitle: 'Hardware, Embedded & Software Projects',
    secCourseEyebrow: 'Academic Foundation · UIT VNU-HCM',
    secCourseTitle: 'Core Coursework & Technical Stack',
  },
};

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.vi[key] || key;
}

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function applyThemeAndLang() {
  document.documentElement.setAttribute('data-theme', state.theme);
  localStorage.setItem('gyb_theme', state.theme);
  localStorage.setItem('gyb_lang', state.lang);
  const themeBtn = document.getElementById('btn-theme');
  const langBtn = document.getElementById('btn-lang');
  if (themeBtn) themeBtn.textContent = state.theme === 'dark' ? '☀ Light' : '☾ Dark';
  if (langBtn) langBtn.textContent = state.lang.toUpperCase();
}

function switchTab(tabId) {
  const valid = ['hub', 'pm25', 'smartt', 'vibration', 'wildrift', 'silicon'];
  state.tab = valid.includes(tabId) ? tabId : 'hub';
  document.querySelectorAll('.view').forEach((el) => el.classList.remove('active'));
  const target = document.getElementById('view-' + state.tab);
  if (target) target.classList.add('active');
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === state.tab);
  });
  if (location.hash !== '#' + state.tab) {
    history.replaceState(null, '', '#' + state.tab);
  }
  renderActiveCharts();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =========================================================================
// RENDER HUB & CV
// =========================================================================
function renderHub() {
  const el = document.getElementById('view-hub');
  if (!el) return;

  const filtered = PROJECTS.filter(
    (p) => state.projectFilter === 'all' || p.category === state.projectFilter
  );

  el.innerHTML = `
    <section class="hero">
      <div class="hero-grid">
        <div>
          <div class="status-pill"><span class="pulse-dot"></span><span>${esc(t('heroBadge'))}</span></div>
          <h1>${esc(t('heroTitlePrefix'))}<span class="accent-grad">${esc(t('heroTitleAccent'))}</span></h1>
          <p class="lead">${esc(t('heroLead'))}</p>
          <div class="cta-row">
            <button class="btn btn-primary" data-jump="pm25">⚡ ${esc(t('btnExplore'))}</button>
            <button class="btn" id="btn-open-print-cv">📄 ${esc(t('btnPrintCv'))}</button>
            <a class="btn" href="${esc(PROFILE.github)}" target="_blank" rel="noopener">GitHub / GreeenyB ↗</a>
            <a class="btn" href="${esc(PROFILE.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>
          </div>
        </div>
        <div class="spec-card">
          <div class="spec-row"><span class="spec-key">ENGINEER</span><span class="spec-val">${esc(PROFILE.name)} (${esc(PROFILE.alias)})</span></div>
          <div class="spec-row"><span class="spec-key">EDUCATION</span><span class="spec-val">UIT — VNU-HCM (2023–2027)</span></div>
          <div class="spec-row"><span class="spec-key">CUMULATIVE GPA</span><span class="spec-val" style="color:var(--emerald-bright)">${esc(PROFILE.gpa)}</span></div>
          <div class="spec-row"><span class="spec-key">ENGLISH</span><span class="spec-val">${esc(PROFILE.toeic)}</span></div>
          <div class="spec-row"><span class="spec-key">FOCUS</span><span class="spec-val">RTL / IC Design · Embedded · Web</span></div>
          <div class="spec-row"><span class="spec-key">EMAIL</span><span class="spec-val"><a href="mailto:${esc(PROFILE.email)}">${esc(PROFILE.email)}</a></span></div>
        </div>
      </div>
    </section>

    <div class="grid cols-4" style="margin-top:18px">
      <div class="kpi-box card-interactive" style="cursor:pointer" data-jump="pm25">
        <div class="kpi-label">PM2.5 FPGA IP · S=3</div>
        <div class="kpi-value" style="color:var(--emerald-bright)">140/140</div>
        <div class="kpi-sub">UART Tang Nano 9K · MAE 15.89 → 4.73</div>
      </div>
      <div class="kpi-box card-interactive" style="cursor:pointer" data-jump="smartt">
        <div class="kpi-label">BÁCH KHOA INNOVATION '26</div>
        <div class="kpi-value" style="color:var(--cyan)">SmartT</div>
        <div class="kpi-sub">Round 2 · ESP32 + Telemetry Console</div>
      </div>
      <div class="kpi-box card-interactive" style="cursor:pointer" data-jump="silicon">
        <div class="kpi-label">MOESI CACHE CONTROLLER</div>
        <div class="kpi-value" style="color:var(--amber)">319 / 0</div>
        <div class="kpi-sub">Checks / Errors · Scalable N=2..16</div>
      </div>
      <div class="kpi-box card-interactive" style="cursor:pointer" data-jump="wildrift">
        <div class="kpi-label">MERGED INTERACTIVE LABS</div>
        <div class="kpi-value" style="color:var(--rose)">5 Modules</div>
        <div class="kpi-sub">PM2.5 · SmartT · FFT · Wild Rift · RV32I</div>
      </div>
    </div>

    <div class="section-head">
      <div>
        <span class="section-eyebrow">${esc(t('secProjectsEyebrow'))}</span>
        <h2>${esc(t('secProjectsTitle'))}</h2>
      </div>
      <div class="pill-tabs">
        ${[
          ['all', state.lang === 'vi' ? 'Tất cả (9)' : 'All (9)'],
          ['rtl', 'RTL & VLSI'],
          ['embedded', 'Embedded / IoT'],
          ['web', 'Web & Tools'],
        ]
          .map(
            ([k, lbl]) =>
              `<button class="pill-btn ${state.projectFilter === k ? 'active' : ''}" data-filter="${k}">${lbl}</button>`
          )
          .join('')}
      </div>
    </div>

    <div class="grid cols-3">
      ${filtered
        .map(
          (p) => `
        <article class="card card-interactive" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
              <span class="chip chip-${p.tone}">${esc(p.badge)}</span>
              <span class="mono" style="font-size:11.5px;color:var(--muted)">${esc(p.period)}</span>
            </div>
            <h3>${esc(p.title)}</h3>
            <p style="font-size:13.5px">${esc(p.summary[state.lang])}</p>
            <div class="chip-row">
              ${p.stack.map((s) => `<span class="chip">${esc(s)}</span>`).join('')}
            </div>
          </div>
          <div>
            <div style="border-top:1px dashed var(--border);padding-top:10px;margin-top:4px;font-size:12px;color:var(--text-soft)">
              ${p.metrics.map((m) => `<div>• ${esc(m)}</div>`).join('')}
            </div>
            <div class="cta-row" style="margin-top:12px">
              ${
                p.tabTarget !== 'hub'
                  ? `<button class="btn btn-primary" style="padding:6px 12px;font-size:12px" data-jump="${p.tabTarget}">Mở Lab trực tiếp →</button>`
                  : ''
              }
              <button class="btn" style="padding:6px 12px;font-size:12px" data-detail="${p.id}">Chi tiết kỹ thuật</button>
            </div>
          </div>
        </article>`
        )
        .join('')}
    </div>

    <div class="section-head">
      <div>
        <span class="section-eyebrow">${esc(t('secCourseEyebrow'))}</span>
        <h2>${esc(t('secCourseTitle'))}</h2>
      </div>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <h3>Kỹ năng & Công cụ (Technical Stack)</h3>
        ${PROFILE.skills
          .map(
            (sg) => `
          <div style="margin-top:12px">
            <div class="mono" style="font-size:12px;color:var(--muted);margin-bottom:6px">${esc(sg.group)}</div>
            <div class="chip-row" style="margin-top:0">
              ${sg.items.map((it) => `<span class="chip chip-${sg.tone}">${esc(it)}</span>`).join('')}
            </div>
          </div>`
          )
          .join('')}
      </div>
      <div class="card">
        <h3>Điểm nổi bật học phần UIT (GPA ${esc(PROFILE.gpa)})</h3>
        <div class="table-wrap" style="margin-top:10px">
          <table>
            <thead><tr><th>Mã</th><th>Học phần</th><th>Điểm / 10</th></tr></thead>
            <tbody>
              ${PROFILE.coursework
                .map(
                  (c) => `
                <tr>
                  <td class="mono" style="color:var(--emerald-bright)">${esc(c.code)}</td>
                  <td>${esc(c.name)}</td>
                  <td class="mono" style="font-weight:700">${esc(c.score)}</td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.onclick = () => {
      state.projectFilter = btn.dataset.filter;
      renderHub();
    };
  });
  el.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.onclick = () => switchTab(btn.dataset.jump);
  });
  el.querySelectorAll('[data-detail]').forEach((btn) => {
    btn.onclick = () => openProjectDetail(btn.dataset.detail);
  });
  const printBtn = document.getElementById('btn-open-print-cv');
  if (printBtn) printBtn.onclick = () => window.print();
}

function openProjectDetail(id) {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) return;
  const modal = document.getElementById('detail-modal');
  const body = document.getElementById('detail-modal-body');
  if (!modal || !body) return;
  body.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
      <span class="chip chip-${p.tone}">${esc(p.badge)}</span>
      <button class="icon-btn" id="close-detail">✕ Đóng</button>
    </div>
    <h2 style="margin-top:12px">${esc(p.title)}</h2>
    <p>${esc(p.summary[state.lang])}</p>
    <div class="terminal" style="margin:12px 0">${esc(p.details[state.lang])}</div>
    <div class="chip-row">${p.stack.map((s) => `<span class="chip">${esc(s)}</span>`).join('')}</div>
    <div style="margin-top:14px">
      <strong>Verified Metrics & Evidence:</strong>
      <ul style="margin:6px 0 0 18px;color:var(--text-soft)">
        ${p.metrics.map((m) => `<li>${esc(m)}</li>`).join('')}
      </ul>
    </div>
    ${
      p.tabTarget !== 'hub'
        ? `<div class="cta-row"><button class="btn btn-primary" id="detail-go-lab">Mở Sandbox tương tác →</button></div>`
        : ''
    }
  `;
  modal.classList.add('open');
  document.getElementById('close-detail').onclick = () => modal.classList.remove('open');
  const go = document.getElementById('detail-go-lab');
  if (go) {
    go.onclick = () => {
      modal.classList.remove('open');
      switchTab(p.tabTarget);
    };
  }
}

// =========================================================================
// RENDER PM2.5 FPGA & DUAL-EMA LAB
// =========================================================================
function renderPm25() {
  const el = document.getElementById('view-pm25');
  if (!el) return;

  const activeReg = PM25_APB_REGS.find((r) => r.addr === state.pm25ActiveReg) || PM25_APB_REGS[6];
  const sim = runPm25Sim(state.pm25Scenario, state.pm25ShiftS, state.pm25QcGate);
  const lastFused = sim.fused[sim.fused.length - 1];
  const lastBias = sim.biasHist[sim.biasHist.length - 1];
  const alertActive = sim.alerts[sim.alerts.length - 1];
  const rowS = PM25_S_TABLE.find((r) => r.s === state.pm25ShiftS) || PM25_S_TABLE[1];

  el.innerHTML = `
    <div class="lab-header">
      <div class="chip-row" style="margin-top:0;margin-bottom:10px">
        <span class="chip chip-emerald">UIT IC Design Competition 2026</span>
        <span class="chip chip-cyan">Tang Nano 9K · GW1NR-9</span>
        <span class="chip chip-amber">Upgraded from sma_ema_dual_ema_analysis.html</span>
      </div>
      <h2>PM2.5 Adaptive-Bias FPGA IP & Dual-EMA Lab</h2>
      <p>Lõi RTL bus-independent hiệu chỉnh nền CAMS bằng độ lệch thích nghi số nguyên x16 (α = 1/2^S) qua cổng QC hai tầng PurpleAir, xuất song song <strong>APB3</strong> (SoC) & <strong>UART 115200</strong> (FPGA thực tế).</p>
    </div>

    <div class="control-bar">
      <div class="pill-tabs">
        <button class="pill-btn ${state.pm25Mode === 'fusion' ? 'active' : ''}" data-pm-mode="fusion">FPGA Bias Fusion (x16)</button>
        <button class="pill-btn ${state.pm25Mode === 'dual_ema' ? 'active' : ''}" data-pm-mode="dual_ema">So sánh SMA vs Dual EMA</button>
      </div>
      <div class="control-group">
        <label>KỊCH BẢN</label>
        <select id="pm-scenario">
          <option value="qc_fail" ${state.pm25Scenario === 'qc_fail' ? 'selected' : ''}>Nhiễu Spike + QC Gate</option>
          <option value="spike" ${state.pm25Scenario === 'spike' ? 'selected' : ''}>Đột biến PM2.5 thực</option>
          <option value="hysteresis" ${state.pm25Scenario === 'hysteresis' ? 'selected' : ''}>Dao động ngưỡng (Hysteresis)</option>
          <option value="drift" ${state.pm25Scenario === 'drift' ? 'selected' : ''}>Trôi nền dài hạn (415h style)</option>
        </select>
      </div>
      <div class="control-group">
        <label>SHIFT S = ${state.pm25ShiftS} (α = 1/${Math.pow(2, state.pm25ShiftS)})</label>
        <input id="pm-shift" type="range" min="2" max="6" value="${state.pm25ShiftS}" />
      </div>
      <label class="control-group" style="cursor:pointer">
        <input id="pm-qc" type="checkbox" ${state.pm25QcGate ? 'checked' : ''} />
        <span>Bật QC 2 tầng (|A-B| gate)</span>
      </label>
    </div>

    <div class="grid cols-4" style="margin-bottom:16px">
      <div class="kpi-box"><div class="kpi-label">FUSED OUTPUT pF[t]</div><div class="kpi-value" style="color:var(--emerald-bright)">${lastFused.toFixed(2)}</div><div class="kpi-sub">µg/m³ (độ phân giải 0.0625)</div></div>
      <div class="kpi-box"><div class="kpi-label">BIAS STATE b[t]</div><div class="kpi-value" style="color:var(--cyan)">${lastBias >= 0 ? '+' : ''}${lastBias.toFixed(2)}</div><div class="kpi-sub">Cập nhật bằng error >>> ${state.pm25ShiftS}</div></div>
      <div class="kpi-box"><div class="kpi-label">BENCHMARK 415H (S=${rowS.s})</div><div class="kpi-value" style="color:var(--amber)">${rowS.mae}</div><div class="kpi-sub">MAE µg/m³ (CAMS gốc: 15.8884)</div></div>
      <div class="kpi-box"><div class="kpi-label">ALERT HYSTERESIS</div><div class="kpi-value" style="color:${alertActive ? 'var(--rose)' : 'var(--emerald-bright)'}">${alertActive ? 'ALERT ON' : 'SAFE'}</div><div class="kpi-sub">Bật ≥ 35.375 · Tắt ≤ 32.0 µg/m³</div></div>
    </div>

    <div class="card" style="margin-bottom:16px">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px">
        <strong>Biểu đồ mô phỏng thời gian thực (Causal Pre-Update x16 / Dual EMA)</strong>
        <span class="mono" style="font-size:12px;color:var(--muted)">
          ${state.pm25Mode === 'fusion' ? 'Xanh lá: Fused | Đỏ: PurpleAir | Xám đứt: CAMS | Chấm vàng: QC bị loại' : 'Đỏ đứt: Thô | Vàng: SMA(5) | Xanh lá: EMA nhanh (0.45) | Xanh dương: EMA chậm (0.10)'}
        </span>
      </div>
      <div class="canvas-wrap"><canvas id="pm25-canvas" class="sim-canvas"></canvas></div>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <h3>APB3 Register Map (Click để kiểm tra thanh ghi)</h3>
        <div class="table-wrap" style="margin-top:10px">
          <table>
            <thead><tr><th>Offset</th><th>Register</th><th>Access</th></tr></thead>
            <tbody>
              ${PM25_APB_REGS.map(
                (r) => `
                <tr class="clickable-row ${state.pm25ActiveReg === r.addr ? 'row-active' : ''}" data-reg="${r.addr}">
                  <td class="mono" style="color:var(--emerald-bright)">${r.addr}</td>
                  <td class="mono" style="font-weight:600">${r.name}</td>
                  <td class="mono">${r.access}</td>
                </tr>`
              ).join('')}
            </tbody>
          </table>
        </div>
        <div class="terminal" style="margin-top:10px">[${activeReg.addr}] ${activeReg.name} (${activeReg.access})
${activeReg.desc}</div>
      </div>

      <div class="card">
        <h3>Kết quả triển khai Tang Nano 9K & Hệ số S=2..6</h3>
        <div class="chip-row" style="margin-bottom:12px">
          <span class="chip chip-emerald">LUT: 490/8,640 (6%)</span>
          <span class="chip chip-cyan">Reg: 283/6,693 (5%)</span>
          <span class="chip chip-amber">Fmax: 58.705 MHz @ 27 MHz</span>
          <span class="chip chip-violet">UART: 140/140 · APB3: 89/325</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>S</th><th>α</th><th>MAE</th><th>RMSE</th><th>Std (x16)</th></tr></thead>
            <tbody>
              ${PM25_S_TABLE.map(
                (r) => `
                <tr class="${r.s === state.pm25ShiftS ? 'row-active' : ''}">
                  <td class="mono">${r.s}${r.s === 3 ? ' ★' : ''}</td>
                  <td class="mono">${r.alpha}</td>
                  <td class="mono">${r.mae.toFixed(4)}</td>
                  <td class="mono">${r.rmse.toFixed(4)}</td>
                  <td class="mono">${r.std.toFixed(2)}</td>
                </tr>`
              ).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-pm-mode]').forEach((b) => {
    b.onclick = () => { state.pm25Mode = b.dataset.pmMode; renderPm25(); };
  });
  document.getElementById('pm-scenario').onchange = (e) => { state.pm25Scenario = e.target.value; renderPm25(); };
  document.getElementById('pm-shift').oninput = (e) => { state.pm25ShiftS = Number(e.target.value); renderPm25(); };
  document.getElementById('pm-qc').onchange = (e) => { state.pm25QcGate = e.target.checked; renderPm25(); };
  el.querySelectorAll('[data-reg]').forEach((tr) => {
    tr.onclick = () => { state.pm25ActiveReg = tr.dataset.reg; renderPm25(); };
  });

  drawPm25Chart(document.getElementById('pm25-canvas'), sim, state.pm25Mode);
}

// =========================================================================
// RENDER SMARTT FLEET TELEMETRY
// =========================================================================
function renderSmartt() {
  const el = document.getElementById('view-smartt');
  if (!el) return;

  const sim = runSmarttSim(state.smarttScenario);
  const lastRaw = sim.rawPct[sim.rawPct.length - 1];
  const lastFilt = sim.filteredPct[sim.filteredPct.length - 1];
  const lastSpd = sim.speed[sim.speed.length - 1];

  el.innerHTML = `
    <div class="lab-header">
      <div class="chip-row" style="margin-top:0;margin-bottom:10px">
        <span class="chip chip-cyan">Bách Khoa Innovation 2026 · Round 2</span>
        <span class="chip chip-emerald">Team BKUIT (HCMUT · UIT · RMIT)</span>
        <span class="chip chip-amber">ESP32 + ADS1115 + React/TanStack + SQLite</span>
      </div>
      <h2>SmartT — Fuel Monitoring & Fleet Telemetry Console</h2>
      <p>Trust The Signal: kết hợp mức nhiên liệu, trạng thái khóa điện (Ignition), gia tốc chuyển động và vị trí GPS trong cùng một bản ghi telemetry để phân biệt rõ <strong>sóng sánh đường xóc</strong>, <strong>nạp nhiên liệu</strong> và <strong>tụt nhiên liệu bất thường</strong>.</p>
    </div>

    <div class="control-bar">
      <div class="control-group">
        <label>XE ĐỘI</label>
        <select id="sm-vehicle">
          ${['XE-01 · Thủ Đức', 'XE-02 · Bình Dương', 'XE-03 · Đồng Nai']
            .map((v) => `<option value="${v}" ${state.smarttVehicle === v ? 'selected' : ''}>${v}</option>`)
            .join('')}
        </select>
      </div>
      <div class="pill-tabs">
        ${[
          ['slosh', 'Chống sóng sánh (Median+EMA)'],
          ['refuel', 'Kịch bản Nạp nhiên liệu'],
          ['drop', 'Cảnh báo Tụt áp / Rút trộm'],
          ['cruise', 'Chạy đường trường ổn định'],
        ]
          .map(
            ([k, lbl]) =>
              `<button class="pill-btn ${state.smarttScenario === k ? 'active' : ''}" data-sm-sc="${k}">${lbl}</button>`
          )
          .join('')}
      </div>
    </div>

    <div class="grid cols-4" style="margin-bottom:16px">
      <div class="kpi-box"><div class="kpi-label">STABILIZED FUEL</div><div class="kpi-value" style="color:var(--cyan)">${lastFilt.toFixed(1)}%</div><div class="kpi-sub">Raw ADS1115: ${lastRaw.toFixed(1)}%</div></div>
      <div class="kpi-box"><div class="kpi-label">SPEED / MOTION</div><div class="kpi-value" style="color:var(--emerald-bright)">${lastSpd} km/h</div><div class="kpi-sub">${lastSpd > 3 ? 'Vehicle Moving' : 'Ignition / Stationary'}</div></div>
      <div class="kpi-box"><div class="kpi-label">PIPELINE STAGES</div><div class="kpi-value">4 Stages</div><div class="kpi-sub">Read → Stabilize → Classify → Review</div></div>
      <div class="kpi-box"><div class="kpi-label">CLASSIFIED EVENTS</div><div class="kpi-value" style="color:${sim.events.some((e) => e.type === 'ALERT') ? 'var(--rose)' : 'var(--emerald-bright)'}">${sim.events.length}</div><div class="kpi-sub">${esc(state.smarttVehicle)}</div></div>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:10px">
          <strong>Biểu đồ mức nhiên liệu thô vs đã lọc Median + EMA</strong>
          <span class="mono" style="font-size:11.5px;color:var(--muted)">Vàng đứt: Raw | Xanh cyan: Stabilized</span>
        </div>
        <div class="canvas-wrap"><canvas id="smartt-canvas" class="sim-canvas"></canvas></div>
      </div>

      <div class="card">
        <h3>Telemetry Event Log & Kiến trúc hệ thống</h3>
        <div class="terminal" style="margin:10px 0;max-height:175px;overflow:auto">${
          sim.events.length
            ? sim.events.map((ev) => `[t=${String(ev.t).padStart(2, '0')}] [${ev.type}] ${ev.label}`).join('\n')
            : '[OK] Không có biến động nhiên liệu bất thường trong cửa sổ quan sát.'
        }</div>
        <p style="font-size:13px"><strong>4 bề mặt vận hành thực tế:</strong></p>
        <div class="chip-row">
          <span class="chip chip-emerald">SmartT_Core_Demo (ESP32 + OLED)</span>
          <span class="chip chip-cyan">server/app.py (Python + SQLite)</span>
          <span class="chip chip-amber">apps/website (TanStack Start)</span>
          <span class="chip chip-violet">apps/dashboard (Fleet Ops)</span>
        </div>
      </div>
    </div>
  `;

  document.getElementById('sm-vehicle').onchange = (e) => { state.smarttVehicle = e.target.value; renderSmartt(); };
  el.querySelectorAll('[data-sm-sc]').forEach((b) => {
    b.onclick = () => { state.smarttScenario = b.dataset.smSc; renderSmartt(); };
  });

  drawSmarttChart(document.getElementById('smartt-canvas'), sim);
}

// =========================================================================
// RENDER EDGE VIBRATION MONITOR (CE339)
// =========================================================================
function renderVibration() {
  const el = document.getElementById('view-vibration');
  if (!el) return;

  const sim = runVibrationSim(state.vibMode, state.vibPhase, state.vibNoise);

  el.innerHTML = `
    <div class="lab-header">
      <div class="chip-row" style="margin-top:0;margin-bottom:10px">
        <span class="chip chip-amber">CE339 Group N06 · Topic E2</span>
        <span class="chip chip-emerald">ESP32 + MPU6050 (1 kHz)</span>
        <span class="chip chip-cyan">MQTT + FastAPI + SQLite</span>
      </div>
      <h2>Edge Vibration & FFT Condition Monitor</h2>
      <p>Nâng cấp trực tiếp từ dashboard FastAPI của đồ án CE339: theo dõi gia tốc 1 kHz, trích xuất RMS, Absolute Peak, Crest Factor và năng lượng phổ <strong>1x (20–30 Hz)</strong> / <strong>2x (45–55 Hz)</strong> qua giao thức MQTT.</p>
    </div>

    <div class="control-bar">
      <div class="pill-tabs">
        ${[
          ['normal', 'Normal (Vận hành êm)'],
          ['imbalance', 'Imbalance (Đỉnh 25 Hz)'],
          ['loose', 'Loose Mounting (Hài 50 Hz)'],
        ]
          .map(
            ([m, lbl]) =>
              `<button class="pill-btn ${state.vibMode === m ? 'active' : ''}" data-vib-mode="${m}">${lbl}</button>`
          )
          .join('')}
      </div>
      <div class="pill-tabs">
        <button class="pill-btn ${state.vibView === 'time' ? 'active' : ''}" data-vib-view="time">Time Waveform</button>
        <button class="pill-btn ${state.vibView === 'fft' ? 'active' : ''}" data-vib-view="fft">FFT Spectrum</button>
      </div>
      <button class="btn" id="vib-toggle" style="padding:6px 12px;font-size:12.5px">${state.vibRunning ? '⏸ Tạm dừng stream' : '▶ Tiếp tục stream'}</button>
    </div>

    <div class="grid cols-4" style="margin-bottom:16px">
      <div class="kpi-box"><div class="kpi-label">RMS (g)</div><div class="kpi-value" id="vib-rms" style="color:var(--emerald-bright)">${sim.rms.toFixed(4)}</div><div class="kpi-sub">Root Mean Square X-axis</div></div>
      <div class="kpi-box"><div class="kpi-label">ABSOLUTE PEAK (g)</div><div class="kpi-value" id="vib-peak" style="color:var(--cyan)">${sim.absPeak.toFixed(4)}</div><div class="kpi-sub">Đỉnh biên độ trong cửa sổ</div></div>
      <div class="kpi-box"><div class="kpi-label">CREST FACTOR</div><div class="kpi-value" id="vib-crest" style="color:var(--amber)">${sim.crest.toFixed(3)}</div><div class="kpi-sub">Peak / RMS ratio</div></div>
      <div class="kpi-box"><div class="kpi-label">FFT BANDS (g²)</div><div class="kpi-value" id="vib-bands" style="font-size:17px;color:var(--rose)">1x: ${sim.p1x.toFixed(3)} · 2x: ${sim.p2x.toFixed(3)}</div><div class="kpi-sub">20–30 Hz vs 45–55 Hz</div></div>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <div style="display:flex;justify-content:space-between;margin-bottom:10px">
          <strong>${state.vibView === 'fft' ? 'Phân tích phổ FFT (20–30 Hz & 45–55 Hz)' : 'Tín hiệu gia tốc theo thời gian (MPU6050 X-axis)'}</strong>
          <span class="mono" style="font-size:11.5px;color:var(--emerald-bright)">schema_version: 2</span>
        </div>
        <div class="canvas-wrap"><canvas id="vib-canvas" class="sim-canvas"></canvas></div>
      </div>
      <div class="card">
        <h3>MQTT Interface Contract & Verification</h3>
        <div class="terminal" style="margin:10px 0">Topic base: ce339/N06/e2/esp32-01
  /telemetry  -> QoS 0 non-retained (RMS, peak, crest, FFT)
  /status     -> QoS 0/1 retained + Last Will
  /cmd        -> QoS 1 (command ID + 15s TTL)
  /ack        -> QoS 0 duplicate-result caching

Pins: MPU6050 SDA/SCL 21/22 | Button 18 | LEDs 25/26/27
Local Tests: 25 Python tests + host-compiled C logic PASS</div>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-vib-mode]').forEach((b) => {
    b.onclick = () => { state.vibMode = b.dataset.vibMode; renderVibration(); };
  });
  el.querySelectorAll('[data-vib-view]').forEach((b) => {
    b.onclick = () => { state.vibView = b.dataset.vibView; renderVibration(); };
  });
  document.getElementById('vib-toggle').onclick = () => {
    state.vibRunning = !state.vibRunning;
    renderVibration();
  };

  drawVibrationChart(document.getElementById('vib-canvas'), sim, state.vibView);
}

// =========================================================================
// RENDER WILD RIFT 7.3F META & DPS LAB
// =========================================================================
function renderWildRift() {
  const el = document.getElementById('view-wildrift');
  if (!el) return;

  const ch = WR_CHAMPIONS[state.wrChamp];
  const dps = calcWildRiftDps(state.wrChamp, state.wrLevel, state.wrTarget);

  el.innerHTML = `
    <div class="lab-header">
      <div class="chip-row" style="margin-top:0;margin-bottom:10px">
        <span class="chip chip-rose">Patch 7.3f · Center Stage</span>
        <span class="chip chip-amber">Crit 200% / 230% · AS Cap 3.00/s</span>
        <span class="chip chip-cyan">Ported from D:/Game/Wildrift</span>
      </div>
      <h2>Wild Rift Meta, Bài Dị & DPS Lab (Patch 7.3f)</h2>
      <p>Phiên bản tích hợp trực tiếp từ app React/TypeScript nghiên cứu Meta Server Trung Quốc (<code>lolm.qq.com</code>), giả lập DPS Build A vs Build B và tốc độ Clear Rừng chuẩn mốc Cua <strong>1:25</strong>.</p>
    </div>

    <div class="control-bar">
      <div class="control-group">
        <label>TƯỚNG</label>
        <select id="wr-champ">
          ${Object.entries(WR_CHAMPIONS)
            .map(([k, v]) => `<option value="${k}" ${state.wrChamp === k ? 'selected' : ''}>${v.name}</option>`)
            .join('')}
        </select>
      </div>
      <div class="control-group">
        <label>MỤC TIÊU</label>
        <select id="wr-target">
          ${Object.entries(WR_TARGETS)
            .map(([k, v]) => `<option value="${k}" ${state.wrTarget === k ? 'selected' : ''}>${v.label}</option>`)
            .join('')}
        </select>
      </div>
      <div class="control-group">
        <label>LEVEL ${state.wrLevel}</label>
        <input id="wr-level" type="range" min="1" max="15" value="${state.wrLevel}" />
      </div>
    </div>

    <div class="grid cols-2" style="margin-bottom:16px">
      <div class="card">
        <div class="chip chip-emerald" style="margin-bottom:8px">BUILD A · ${esc(ch.buildA.keystone)}</div>
        <h3>${esc(ch.buildA.name)}</h3>
        <div class="grid cols-3" style="margin-top:12px">
          <div class="kpi-box"><div class="kpi-label">TOTAL DPS</div><div class="kpi-value" style="color:var(--emerald-bright)">${dps.nowA.total}</div></div>
          <div class="kpi-box"><div class="kpi-label">ATK SPEED</div><div class="kpi-value" style="color:var(--cyan)">${dps.nowA.as}/s</div></div>
          <div class="kpi-box"><div class="kpi-label">CRIT RATE</div><div class="kpi-value" style="color:var(--amber)">${dps.nowA.critPct}%</div></div>
        </div>
      </div>

      <div class="card">
        <div class="chip chip-cyan" style="margin-bottom:8px">BUILD B · ${esc(ch.buildB.keystone)}</div>
        <h3>${esc(ch.buildB.name)}</h3>
        <div class="grid cols-3" style="margin-top:12px">
          <div class="kpi-box"><div class="kpi-label">TOTAL DPS</div><div class="kpi-value" style="color:var(--cyan)">${dps.nowB.total}</div></div>
          <div class="kpi-box"><div class="kpi-label">ATK SPEED</div><div class="kpi-value">${dps.nowB.as}/s</div></div>
          <div class="kpi-box"><div class="kpi-label">CRIT RATE</div><div class="kpi-value">${dps.nowB.critPct}%</div></div>
        </div>
      </div>
    </div>

    <div class="card" style="margin-bottom:16px">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px">
        <strong>Đường cong Power Spike Lv 1 → Lv 15 (Build A xanh lá vs Build B xanh dương)</strong>
        <span class="mono" style="font-size:12px;color:var(--amber)">Vạch vàng: Level ${state.wrLevel} đang chọn</span>
      </div>
      <div class="canvas-wrap"><canvas id="wr-canvas" class="sim-canvas"></canvas></div>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <h3>Botlane Meta & Bài Dị Nổi Bật (7.3f)</h3>
        <div style="display:grid;gap:10px;margin-top:10px">
          ${WR_BOT_COMBOS.map(
            (c) => `
            <div style="border:1px solid var(--border);border-radius:12px;padding:12px;background:var(--surface-2)">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <strong>${esc(c.name)}</strong>
                <span class="chip chip-emerald">${c.tier} · ${c.wr}% WR</span>
              </div>
              <div class="mono" style="font-size:11.5px;color:var(--cyan);margin:4px 0">${esc(c.items73)}</div>
              <p style="font-size:12.5px;margin:4px 0">${esc(c.why)}</p>
              <div style="font-size:12px;color:var(--amber)"><strong>Combo:</strong> ${esc(c.combo)}</div>
            </div>`
          ).join('')}
        </div>
      </div>

      <div class="card">
        <h3>Đua Tốc Độ Clear Rừng 6 Bãi (Mốc Cua 1:25)</h3>
        <div style="display:grid;gap:11px;margin-top:12px">
          ${WR_JUNGLE_CLEAR.map((j) => {
            const pct = Math.max(25, Math.min(100, ((92 - j.sec) / 20) * 100));
            return `
              <div>
                <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px">
                  <span><strong>${esc(j.name)}</strong> <span class="mono" style="color:var(--emerald-bright)">${j.wr}% WR</span></span>
                  <span class="mono">${j.clear} · ${j.hp}% HP</span>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:linear-gradient(90deg,var(--emerald),var(--cyan))"></div></div>
                <div style="font-size:11.5px;color:var(--muted);margin-top:3px">${esc(j.note)}</div>
              </div>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;

  document.getElementById('wr-champ').onchange = (e) => { state.wrChamp = e.target.value; renderWildRift(); };
  document.getElementById('wr-target').onchange = (e) => { state.wrTarget = e.target.value; renderWildRift(); };
  document.getElementById('wr-level').oninput = (e) => { state.wrLevel = Number(e.target.value); renderWildRift(); };

  drawWrDpsChart(document.getElementById('wr-canvas'), dps, state.wrLevel);
}

// =========================================================================
// RENDER SILICON SANDBOX & PROJECT ARCHIVE
// =========================================================================
function renderSilicon() {
  const el = document.getElementById('view-silicon');
  if (!el) return;

  const pipe = computePipelineCycle(state.rvCycle, state.rvForwarding);
  const stageNames = ['IF (Fetch)', 'ID (Decode)', 'EX (Execute)', 'MEM (Memory)', 'WB (Writeback)'];

  el.innerHTML = `
    <div class="lab-header">
      <div class="chip-row" style="margin-top:0;margin-bottom:10px">
        <span class="chip chip-emerald">CE213 · RV32I 5-Stage</span>
        <span class="chip chip-cyan">CE206 · MOESI N-Core</span>
        <span class="chip chip-violet">Software & AI Notes</span>
      </div>
      <h2>Silicon Architecture Sandbox & Project Archive</h2>
      <p>Mô phỏng trực quan đường ống <strong>RISC-V RV32I 5 tầng</strong> (Forwarding vs Load-Use Stall), máy trạng thái <strong>MOESI Cache Coherence</strong> và kho tổng hợp các dự án/trò chuyện khác trên máy.</p>
    </div>

    <div class="card" style="margin-bottom:16px">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center">
        <div>
          <h3>RISC-V RV32I 5-Stage Pipeline Stepper (Chu kỳ CLK = ${state.rvCycle})</h3>
          <div class="mono" style="font-size:12px;color:var(--emerald-bright)">${esc(pipe.note)}</div>
        </div>
        <div class="cta-row" style="margin-top:0">
          <button class="btn" id="rv-prev">← Lùi CLK</button>
          <button class="btn btn-primary" id="rv-next">CLK +1 →</button>
          <button class="btn" id="rv-reset">Reset</button>
          <label class="control-group" style="cursor:pointer">
            <input id="rv-fwd" type="checkbox" ${state.rvForwarding ? 'checked' : ''} />
            <span>Forwarding Unit</span>
          </label>
        </div>
      </div>

      <div class="pipeline-stages">
        ${pipe.stages
          .map((inst, idx) => {
            const isBubble = inst === 'NOP';
            const label = inst === null ? 'IDLE' : isBubble ? 'BUBBLE (NOP)' : RV32I_PROGRAM[inst];
            const cls = isBubble ? 'stall' : pipe.note.includes('FORWARDING') && idx === 2 ? 'fwd' : '';
            return `
              <div class="stage-box ${cls}">
                <div class="stage-name">${stageNames[idx]}</div>
                <div class="stage-inst">${esc(label)}</div>
                <div class="stage-note">${isBubble ? 'Stall 1 chu kỳ' : inst !== null ? 'Active' : '—'}</div>
              </div>`;
          })
          .join('')}
      </div>

      <div class="terminal">Chương trình mẫu (CE213 Hazard Sequence):
  0: LW   x1, 0(x2)      # Lấy dữ liệu tại MEM -> gây 1 load-use stall với ADD
  1: ADD  x3, x1, x4     # Phụ thuộc x1 từ LW (MEM/WB forwarding)
  2: SUB  x5, x3, x6     # Phụ thuộc x3 từ ADD (EX/MEM forwarding -> 0 stall)
  3: SW   x5, 4(x2)
  4: BEQ  x5, x0, LOOP</div>
    </div>

    <div class="card" style="margin-bottom:16px">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px">
        <div>
          <h3>MOESI Directory-Based Cache Coherence (CE206 DA2 · Line 0x0040)</h3>
          <div class="mono" style="font-size:12px;color:var(--cyan)">Directory State: ${state.moesiDir} | Owner: ${state.moesiOwner}</div>
        </div>
        <button class="btn" id="moesi-reset">Reset Cache Line</button>
      </div>

      <div class="grid cols-4" style="margin-bottom:12px">
        ${state.moesiCores
          .map(
            (st, i) => `
          <div class="kpi-box">
            <div class="kpi-label">CORE ${i}</div>
            <div class="kpi-value" style="color:${st === 'M' ? 'var(--rose)' : st === 'O' ? 'var(--amber)' : st === 'E' ? 'var(--emerald-bright)' : st === 'S' ? 'var(--cyan)' : 'var(--muted)'}">${st}</div>
            <div class="cta-row" style="margin-top:8px;gap:6px">
              <button class="pill-btn" data-m-read="${i}">Read</button>
              <button class="pill-btn" data-m-write="${i}">Write</button>
            </div>
          </div>`
          )
          .join('')}
      </div>
      <div class="terminal" style="max-height:140px;overflow:auto">${state.moesiLog.slice(-5).join('\n')}</div>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <h3>Kho Công Cụ & Dự Án Phần Mềm</h3>
        <ul style="margin:8px 0 0 18px;color:var(--text-soft);font-size:13.5px">
          <li><strong>Core Keeper Save & World Editor:</strong> Python 3.13 + PyQt5 + Brotli D3D11 shader map renderer (1,927 vật phẩm, 130 ô đồ, backup nguyên tử).</li>
          <li><strong>Ôn tập Luật Thanh tra &amp; Đất đai:</strong> <a href="https://greeenyb.github.io/ontap-luat-thanhtra-datdai-2025/" target="_blank" rel="noopener">Web trắc nghiệm 570 câu (8 mục) ↗</a> trên GitHub Pages.</li>
          <li><strong>IE106 UI/Storefront Audit:</strong> Nghiên cứu trải nghiệm & giao diện thương mại điện tử (Ananas / Arora / MTP Shop, điểm học phần 8.5/10).</li>
          <li><strong>UIT Car Racing:</strong> Huấn luyện DeepLab segmentation trên tập MASK120/160.</li>
          <li><strong>Minecraft AntarchyCraft:</strong> Phân tích & tối ưu TPS/RAM cho server LAN modpack.</li>
        </ul>
      </div>
      <div class="card">
        <h3>Ghi chú Gemini Business & .CV Domain</h3>
        <ul style="margin:8px 0 0 18px;color:var(--text-soft);font-size:13.5px">
          <li><strong>Domain <code>greenyb.cv</code>:</strong> Đã kích hoạt trên hệ sinh thái Ola.cv / Hola.cv DNS (<code>ns1.hola.cv</code>, <code>ns2.hola.cv</code>).</li>
          <li><strong>Dùng với Gemini Business / Enterprise:</strong> Tạo email chuyển tiếp theo domain (vd <code>admin@greenyb.cv</code>) để nhận OTP kích hoạt cổng <code>business.gemini.google</code> (30 ngày thử) hoặc xác thực DNS TXT/MX cho Google Workspace.</li>
          <li><strong>Ưu đãi Sinh viên UIT:</strong> Có thể dùng email <code>.edu.vn</code> xác minh SheerID để nhận Google AI Pro 1 năm cho nhu cầu cá nhân.</li>
        </ul>
      </div>
    </div>
  `;

  document.getElementById('rv-prev').onclick = () => { state.rvCycle = Math.max(0, state.rvCycle - 1); renderSilicon(); };
  document.getElementById('rv-next').onclick = () => { state.rvCycle = Math.min(11, state.rvCycle + 1); renderSilicon(); };
  document.getElementById('rv-reset').onclick = () => { state.rvCycle = 0; renderSilicon(); };
  document.getElementById('rv-fwd').onchange = (e) => { state.rvForwarding = e.target.checked; renderSilicon(); };

  document.getElementById('moesi-reset').onclick = () => {
    state.moesiCores = ['I', 'I', 'I', 'I'];
    state.moesiDir = 'UN';
    state.moesiOwner = '-';
    state.moesiLog = ['[RESET] Cache line 0x0040 trở về I / Directory = UN'];
    renderSilicon();
  };
  el.querySelectorAll('[data-m-read]').forEach((b) => {
    b.onclick = () => runMoesi('READ', Number(b.dataset.mRead));
  });
  el.querySelectorAll('[data-m-write]').forEach((b) => {
    b.onclick = () => runMoesi('WRITE', Number(b.dataset.mWrite));
  });
}

function runMoesi(op, coreIdx) {
  const c = [...state.moesiCores];
  const cur = c[coreIdx];
  let msg = '';

  if (op === 'READ') {
    if (cur !== 'I') {
      msg = `[READ HIT] Core ${coreIdx} đọc trực tiếp trạng thái ${cur}`;
    } else {
      const othersActive = c.some((s, i) => i !== coreIdx && s !== 'I');
      if (!othersActive) {
        c[coreIdx] = 'E';
        state.moesiDir = 'EX';
        state.moesiOwner = `Core ${coreIdx}`;
        msg = `[READ MISS → E] Không có sharer khác, Core ${coreIdx} nhận Exclusive`;
      } else {
        for (let i = 0; i < 4; i++) {
          if (c[i] === 'M' || c[i] === 'O') {
            c[i] = 'O';
            state.moesiOwner = `Core ${i}`;
          } else if (c[i] === 'E') {
            c[i] = 'S';
          }
        }
        c[coreIdx] = 'S';
        state.moesiDir = 'SH';
        msg = `[READ MISS → S] Snoop dữ liệu từ Owner/Sharer, Core ${coreIdx} vào trạng thái S`;
      }
    }
  } else {
    // WRITE: invalidate all other sharers, become M
    for (let i = 0; i < 4; i++) {
      if (i !== coreIdx && c[i] !== 'I') c[i] = 'I';
    }
    c[coreIdx] = 'M';
    state.moesiDir = 'EX';
    state.moesiOwner = `Core ${coreIdx}`;
    msg = `[WRITE → M] Gửi Invalidate các sharer khác, Core ${coreIdx} giữ bản Modified duy nhất`;
  }

  state.moesiCores = c;
  state.moesiLog.push(msg);
  renderSilicon();
}

// =========================================================================
// COMMAND PALETTE & PRINT CV
// =========================================================================
function openCommandPalette() {
  const modal = document.getElementById('cmd-modal');
  const input = document.getElementById('cmd-input');
  if (!modal || !input) return;
  modal.classList.add('open');
  input.value = '';
  renderCommandItems('');
  setTimeout(() => input.focus(), 20);
}

function renderCommandItems(query) {
  const list = document.getElementById('cmd-list');
  if (!list) return;
  const q = query.trim().toLowerCase();
  const actions = [
    { label: 'Hub & Interactive CV (Trang chủ)', tag: 'Tab', fn: () => switchTab('hub') },
    { label: 'PM2.5 Adaptive-Bias FPGA & Dual-EMA Lab', tag: 'Lab', fn: () => switchTab('pm25') },
    { label: 'SmartT Fleet Telemetry Dashboard', tag: 'Lab', fn: () => switchTab('smartt') },
    { label: 'Edge Vibration & FFT Monitor (CE339)', tag: 'Lab', fn: () => switchTab('vibration') },
    { label: 'Wild Rift Patch 7.3f Meta & DPS Simulator', tag: 'Lab', fn: () => switchTab('wildrift') },
    { label: 'RISC-V RV32I Pipeline & MOESI Sandbox', tag: 'Lab', fn: () => switchTab('silicon') },
    { label: 'Đổi giao diện Dark / Light Mode', tag: 'Action', fn: () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; applyThemeAndLang(); renderActiveCharts(); } },
    { label: 'Đổi ngôn ngữ Tiếng Việt / English', tag: 'Action', fn: () => { state.lang = state.lang === 'vi' ? 'en' : 'vi'; applyThemeAndLang(); renderAll(); } },
    { label: 'Xuất / In Harvard CV (PDF)', tag: 'Print', fn: () => window.print() },
  ].filter((a) => !q || a.label.toLowerCase().includes(q) || a.tag.toLowerCase().includes(q));

  list.innerHTML = actions
    .map(
      (a, idx) => `
      <div class="cmd-item" data-cmd-idx="${idx}">
        <span>${esc(a.label)}</span>
        <span class="chip">${esc(a.tag)}</span>
      </div>`
    )
    .join('');

  list.querySelectorAll('.cmd-item').forEach((item) => {
    item.onclick = () => {
      document.getElementById('cmd-modal').classList.remove('open');
      actions[Number(item.dataset.cmdIdx)].fn();
    };
  });
}

function renderActiveCharts() {
  if (state.tab === 'pm25') {
    const sim = runPm25Sim(state.pm25Scenario, state.pm25ShiftS, state.pm25QcGate);
    drawPm25Chart(document.getElementById('pm25-canvas'), sim, state.pm25Mode);
  } else if (state.tab === 'smartt') {
    const sim = runSmarttSim(state.smarttScenario);
    drawSmarttChart(document.getElementById('smartt-canvas'), sim);
  } else if (state.tab === 'vibration') {
    const sim = runVibrationSim(state.vibMode, state.vibPhase, state.vibNoise);
    drawVibrationChart(document.getElementById('vib-canvas'), sim, state.vibView);
  } else if (state.tab === 'wildrift') {
    const dps = calcWildRiftDps(state.wrChamp, state.wrLevel, state.wrTarget);
    drawWrDpsChart(document.getElementById('wr-canvas'), dps, state.wrLevel);
  }
}

function renderAll() {
  // Update nav labels
  const mapNav = {
    hub: 'navHub',
    pm25: 'navPm25',
    smartt: 'navSmartt',
    vibration: 'navVib',
    wildrift: 'navWr',
    silicon: 'navSilicon',
  };
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    const k = mapNav[btn.dataset.tab];
    if (k) btn.textContent = t(k);
  });

  renderHub();
  renderPm25();
  renderSmartt();
  renderVibration();
  renderWildRift();
  renderSilicon();
  renderActiveCharts();
}

function startVibrationLoop() {
  setInterval(() => {
    if (state.tab === 'vibration' && state.vibRunning) {
      state.vibPhase += 0.35;
      const sim = runVibrationSim(state.vibMode, state.vibPhase, state.vibNoise);
      const canvas = document.getElementById('vib-canvas');
      if (canvas) drawVibrationChart(canvas, sim, state.vibView);
      const rEl = document.getElementById('vib-rms');
      const pEl = document.getElementById('vib-peak');
      const cEl = document.getElementById('vib-crest');
      const bEl = document.getElementById('vib-bands');
      if (rEl) rEl.textContent = sim.rms.toFixed(4);
      if (pEl) pEl.textContent = sim.absPeak.toFixed(4);
      if (cEl) cEl.textContent = sim.crest.toFixed(3);
      if (bEl) bEl.textContent = `1x: ${sim.p1x.toFixed(3)} · 2x: ${sim.p2x.toFixed(3)}`;
    }
  }, 180);
}

export function initApp() {
  document.body.classList.add('js-ready');
  applyThemeAndLang();

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.onclick = (e) => {
      e.preventDefault();
      switchTab(btn.dataset.tab);
    };
  });
  document.getElementById('brand-home').onclick = () => switchTab('hub');
  document.getElementById('btn-theme').onclick = () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyThemeAndLang();
    renderActiveCharts();
  };
  document.getElementById('btn-lang').onclick = () => {
    state.lang = state.lang === 'vi' ? 'en' : 'vi';
    applyThemeAndLang();
    renderAll();
  };
  document.getElementById('btn-cmd').onclick = openCommandPalette;

  const cmdModal = document.getElementById('cmd-modal');
  const detailModal = document.getElementById('detail-modal');
  cmdModal.onclick = (e) => { if (e.target === cmdModal) cmdModal.classList.remove('open'); };
  detailModal.onclick = (e) => { if (e.target === detailModal) detailModal.classList.remove('open'); };
  document.getElementById('cmd-input').oninput = (e) => renderCommandItems(e.target.value);

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCommandPalette();
    } else if (e.key === 'Escape') {
      cmdModal.classList.remove('open');
      detailModal.classList.remove('open');
    }
  });
  window.addEventListener('resize', renderActiveCharts);

  renderAll();
  const initialHash = (location.hash || '').replace('#', '');
  switchTab(initialHash || 'hub');
  startVibrationLoop();
}

if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', initApp);
}
