"""Pre-render static HTML + inline SVG charts + <details> accordions for no-JS SSR hosting (Ola.cv)."""


def render_static_sections() -> dict[str, str]:
    hub = """
    <section class="hero">
      <div class="hero-grid">
        <div>
          <div class="status-pill"><span class="pulse-dot"></span><span>greenyb.cv • Kỹ sư Máy tính UIT K23 • Dự kiến 2027</span></div>
          <h1>Từ <span class="accent-grad">RTL Silicon đến Edge IoT &amp; Web Labs</span></h1>
          <p class="lead">Không gian tổng hợp hồ sơ kỹ thuật, các hệ thống phần cứng/nhúng và những ứng dụng web tương tác đã được nâng cấp &amp; hợp nhất từ các dự án của Trần Minh Nhật (GreeenyB).</p>
          <div class="cta-row">
            <a class="btn btn-primary" href="#view-pm25">⚡ Khám phá Labs bên dưới</a>
            <a class="btn" href="https://github.com/GreeenyB" target="_blank" rel="noopener">GitHub / GreeenyB ↗</a>
            <a class="btn" href="https://www.linkedin.com/in/tr%E1%BA%A7n-minh-nh%E1%BA%ADt-a7a376392/" target="_blank" rel="noopener">LinkedIn ↗</a>
          </div>
        </div>
        <div class="spec-card">
          <div class="spec-row"><span class="spec-key">ENGINEER</span><span class="spec-val">Trần Minh Nhật (GreeenyB)</span></div>
          <div class="spec-row"><span class="spec-key">EDUCATION</span><span class="spec-val">UIT — VNU-HCM (2023–2027)</span></div>
          <div class="spec-row"><span class="spec-key">CUMULATIVE GPA</span><span class="spec-val" style="color:var(--emerald-bright)">8.0 / 10</span></div>
          <div class="spec-row"><span class="spec-key">ENGLISH</span><span class="spec-val">970 / 990 (L&amp;R)</span></div>
          <div class="spec-row"><span class="spec-key">FOCUS</span><span class="spec-val">RTL / IC Design · Embedded · Web</span></div>
          <div class="spec-row"><span class="spec-key">EMAIL</span><span class="spec-val"><a href="mailto:23521100@gm.uit.edu.vn">23521100@gm.uit.edu.vn</a></span></div>
        </div>
      </div>
    </section>

    <div class="grid cols-4" style="margin-top:18px">
      <a class="kpi-box card-interactive" href="#view-pm25" style="text-decoration:none;color:inherit">
        <div class="kpi-label">PM2.5 FPGA IP · S=3</div>
        <div class="kpi-value" style="color:var(--emerald-bright)">140/140</div>
        <div class="kpi-sub">UART Tang Nano 9K · MAE 15.89 → 4.73</div>
      </a>
      <a class="kpi-box card-interactive" href="#view-smartt" style="text-decoration:none;color:inherit">
        <div class="kpi-label">BÁCH KHOA INNOVATION '26</div>
        <div class="kpi-value" style="color:var(--cyan)">SmartT</div>
        <div class="kpi-sub">Round 2 · ESP32 + Telemetry Console</div>
      </a>
      <a class="kpi-box card-interactive" href="#view-silicon" style="text-decoration:none;color:inherit">
        <div class="kpi-label">MOESI CACHE CONTROLLER</div>
        <div class="kpi-value" style="color:var(--amber)">319 / 0</div>
        <div class="kpi-sub">Checks / Errors · Scalable N=2..16</div>
      </a>
      <a class="kpi-box card-interactive" href="#view-wildrift" style="text-decoration:none;color:inherit">
        <div class="kpi-label">MERGED ENGINEERING LABS</div>
        <div class="kpi-value" style="color:var(--rose)">5 Modules</div>
        <div class="kpi-sub">PM2.5 · SmartT · FFT · Wild Rift · RV32I</div>
      </a>
    </div>

    <div class="section-head">
      <div>
        <span class="section-eyebrow">Dự án &amp; Năng lực đã kiểm chứng</span>
        <h2>Hệ sinh thái công trình phần cứng, nhúng &amp; phần mềm</h2>
      </div>
    </div>

    <div class="grid cols-3">
      <article class="card card-interactive">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span class="chip chip-emerald">FPGA IP · UIT 2026</span><span class="mono" style="font-size:11.5px;color:var(--muted)">2026</span></div>
        <h3>PM2.5 Adaptive-Bias FPGA IP Core</h3>
        <p style="font-size:13.5px">Lõi RTL bus-independent hiệu chỉnh nền CAMS bằng số nguyên x16 (α = 1/8) qua QC hai tầng PurpleAir trên Tang Nano 9K.</p>
        <div class="chip-row"><span class="chip">Verilog</span><span class="chip">Tang Nano 9K</span><span class="chip">APB3</span><span class="chip">UART 8N1</span></div>
        <details class="spec-details"><summary>Thông số kiểm chứng 4 tầng</summary>
          • MAE: 15.8884 → 4.7259 µg/m³ (415h)<br>• UART vật lý: 140/140 (0 mismatch)<br>• APB3 RTL: 89 giao dịch / 325 phép kiểm<br>• Tài nguyên: 490/8,640 LUT (6%), Fmax 58.705 MHz
        </details>
      </article>

      <article class="card card-interactive">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span class="chip chip-cyan">Bách Khoa Innovation 2026</span><span class="mono" style="font-size:11.5px;color:var(--muted)">Round 2</span></div>
        <h3>SmartT Fuel Monitoring &amp; Telemetry</h3>
        <p style="font-size:13.5px">Nguyên mẫu giám sát nhiên liệu đội xe (Team BKUIT): ESP32/ADS1115, lọc Median+EMA chống sóng sánh và React/SQLite console.</p>
        <div class="chip-row"><span class="chip">ESP32</span><span class="chip">ADS1115</span><span class="chip">React/TanStack</span><span class="chip">SQLite</span></div>
        <details class="spec-details"><summary>Kiến trúc 4 bề mặt</summary>
          • SmartT_Core_Demo (Firmware + OLED)<br>• server/app.py (Python + SQLite API)<br>• apps/website &amp; apps/dashboard (React + Vite)
        </details>
      </article>

      <article class="card card-interactive">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span class="chip chip-amber">CE339 N06 · Edge IoT</span><span class="mono" style="font-size:11.5px;color:var(--muted)">2026</span></div>
        <h3>Edge Vibration &amp; FFT Monitor</h3>
        <p style="font-size:13.5px">Giám sát rung động động cơ/quạt 1 kHz bằng MPU6050 + ESP32, tính RMS, Crest Factor, phổ FFT 20–30/45–55 Hz qua MQTT.</p>
        <div class="chip-row"><span class="chip">ESP32</span><span class="chip">MPU6050</span><span class="chip">MQTT</span><span class="chip">FastAPI</span></div>
        <details class="spec-details"><summary>Hợp đồng giao tiếp &amp; kiểm thử</summary>
          • Topic base: ce339/N06/e2/esp32-01<br>• 25 Python tests + host-compiled C checks<br>• Chế độ Normal / Imbalance / Loose Mounting
        </details>
      </article>

      <article class="card card-interactive">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span class="chip chip-emerald">CE213 · Digital RTL</span><span class="mono" style="font-size:11.5px;color:var(--muted)">Feb–Jun 2026</span></div>
        <h3>RISC-V RV32I 5-Stage Processor</h3>
        <p style="font-size:13.5px">Đồng phát triển CPU RV32I 5 tầng pipeline (IF/ID/EX/MEM/WB) hỗ trợ forwarding EX/MEM &amp; MEM/WB, load-use stall và branch redirect.</p>
        <div class="chip-row"><span class="chip">Verilog</span><span class="chip">Quartus</span><span class="chip">ModelSim</span></div>
      </article>

      <article class="card card-interactive">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span class="chip chip-cyan">CE206 · Cache Coherence</span><span class="mono" style="font-size:11.5px;color:var(--muted)">2026</span></div>
        <h3>MOESI Directory Cache Controller</h3>
        <p style="font-size:13.5px">Bộ điều khiển coherence N-core (I/E/M/S/O &amp; UN/SH/EX) kiểm chứng co-simulation Python golden model (319 checks, 0 errors).</p>
        <div class="chip-row"><span class="chip">Verilog-2001</span><span class="chip">Python Scoreboard</span><span class="chip">N=2..16</span></div>
      </article>

      <article class="card card-interactive">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span class="chip chip-rose">Web App · Patch 7.3f</span><span class="mono" style="font-size:11.5px;color:var(--muted)">Nov 2026</span></div>
        <h3>Wild Rift Meta &amp; DPS Lab</h3>
        <p style="font-size:13.5px">App React 19 phân tích Meta Server Trung Quốc (143 tướng), 16 cặp Botlane, tốc độ Clear Rừng 1:25 và mô phỏng DPS Crit 200%/230%.</p>
        <div class="chip-row"><span class="chip">React 19</span><span class="chip">TypeScript</span><span class="chip">Tailwind v4</span><span class="chip">Recharts</span></div>
      </article>

      <article class="card card-interactive">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span class="chip chip-violet">CE118 · CE201 · CE222</span><span class="mono" style="font-size:11.5px;color:var(--muted)">2025–2026</span></div>
        <h3>FP16 FPU, CMOS Flow &amp; RISC-V ISS</h3>
        <p style="font-size:13.5px">FPU FP16 (Verilog/BDF), thiết kế layout cell CMOS (Custom Compiler, HSPICE, StarRC, DRC/LVS) và Assembler + Cache Sim + ISS Python.</p>
        <div class="chip-row"><span class="chip">Synopsys</span><span class="chip">HSPICE</span><span class="chip">StarRC</span><span class="chip">Python</span></div>
      </article>

      <article class="card card-interactive">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span class="chip chip-amber">CE224 · STM32 + ESP32</span><span class="mono" style="font-size:11.5px;color:var(--muted)">Nov 2025–Jan 2026</span></div>
        <h3>Dual-MCU Power Monitoring System</h3>
        <p style="font-size:13.5px">Đo điện áp/dòng AC với STM32F407 + ESP32, cảm biến ZMPT101B/SCT013, hiệu chuẩn ADC, RMS, UART liên MCU, OLED &amp; bảo vệ SSR.</p>
        <div class="chip-row"><span class="chip">STM32F407</span><span class="chip">ESP32</span><span class="chip">I2C OLED</span><span class="chip">Watchdog</span></div>
      </article>

      <article class="card card-interactive">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span class="chip chip-cyan">Python · PyQt5 · D3D11</span><span class="mono" style="font-size:11.5px;color:var(--muted)">Nov 2026</span></div>
        <h3>Core Keeper v1.3 Editor &amp; Tools</h3>
        <p style="font-size:13.5px">Trình chỉnh save an toàn (1,927 vật phẩm, 130 ô đồ, D3D11 Brotli map viewer), kết hợp IE106 UI Audit &amp; UIT Car Racing DeepLab.</p>
        <div class="chip-row"><span class="chip">Python 3.13</span><span class="chip">PyQt5</span><span class="chip">Brotli</span></div>
      </article>
    </div>

    <div class="section-head">
      <div>
        <span class="section-eyebrow">Nền tảng học thuật UIT</span>
        <h2>Bảng điểm chuyên ngành &amp; Kỹ năng cốt lõi</h2>
      </div>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <h3>Kỹ năng &amp; Công cụ (Technical Stack)</h3>
        <div style="margin-top:10px">
          <div class="mono" style="font-size:12px;color:var(--muted);margin-bottom:6px">RTL &amp; Digital Design</div>
          <div class="chip-row"><span class="chip chip-emerald">Verilog-2001</span><span class="chip chip-emerald">SystemVerilog (Labs)</span><span class="chip chip-emerald">Quartus</span><span class="chip chip-emerald">ModelSim</span><span class="chip chip-emerald">APB3 / UART</span><span class="chip chip-emerald">Tang Nano 9K</span></div>
        </div>
        <div style="margin-top:12px">
          <div class="mono" style="font-size:12px;color:var(--muted);margin-bottom:6px">VLSI &amp; IC Flow</div>
          <div class="chip-row"><span class="chip chip-cyan">Synopsys Custom Compiler</span><span class="chip chip-cyan">HSPICE</span><span class="chip chip-cyan">StarRC</span><span class="chip chip-cyan">DRC / LVS</span></div>
        </div>
        <div style="margin-top:12px">
          <div class="mono" style="font-size:12px;color:var(--muted);margin-bottom:6px">Embedded &amp; Software</div>
          <div class="chip-row"><span class="chip chip-amber">STM32F407 / HAL</span><span class="chip chip-amber">ESP32 / FreeRTOS</span><span class="chip chip-amber">C / C++</span><span class="chip chip-violet">Python</span><span class="chip chip-violet">TypeScript / React</span><span class="chip chip-violet">FastAPI / SQLite</span></div>
        </div>
      </div>

      <div class="card">
        <h3>Điểm học phần tiêu biểu UIT (GPA 8.0/10)</h3>
        <div class="table-wrap" style="margin-top:10px">
          <table>
            <thead><tr><th>Mã</th><th>Học phần</th><th>Điểm</th></tr></thead>
            <tbody>
              <tr><td class="mono" style="color:var(--emerald-bright)">CE201</td><td>Project 1 (Assembler, ISS &amp; Cache Sim)</td><td class="mono"><strong>9.0</strong></td></tr>
              <tr><td class="mono" style="color:var(--emerald-bright)">CE222</td><td>Digital IC Design (CMOS/VLSI Flow)</td><td class="mono"><strong>8.8</strong></td></tr>
              <tr><td class="mono" style="color:var(--emerald-bright)">CE103</td><td>Microprocessors &amp; Microcontrollers</td><td class="mono"><strong>8.7</strong></td></tr>
              <tr><td class="mono" style="color:var(--emerald-bright)">CE122</td><td>Circuit Analysis</td><td class="mono"><strong>8.5</strong></td></tr>
              <tr><td class="mono" style="color:var(--emerald-bright)">IE106</td><td>User Interface Design</td><td class="mono"><strong>8.5</strong></td></tr>
              <tr><td class="mono" style="color:var(--emerald-bright)">CE213</td><td>Digital System Design with HDL</td><td class="mono"><strong>8.1</strong></td></tr>
              <tr><td class="mono" style="color:var(--emerald-bright)">IT007</td><td>Operating Systems</td><td class="mono"><strong>8.1</strong></td></tr>
              <tr><td class="mono" style="color:var(--emerald-bright)">CE224</td><td>Embedded System Design</td><td class="mono"><strong>7.9</strong></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    """

    pm25 = """
    <div class="lab-header">
      <div class="chip-row" style="margin-top:0;margin-bottom:10px">
        <span class="chip chip-emerald">UIT IC Design Competition 2026</span>
        <span class="chip chip-cyan">Tang Nano 9K · GW1NR-9</span>
        <span class="chip chip-amber">Upgraded from sma_ema_dual_ema_analysis.html</span>
      </div>
      <h2>PM2.5 Adaptive-Bias FPGA IP &amp; Dual-EMA Lab</h2>
      <p>Lõi RTL bus-independent hiệu chỉnh nền CAMS bằng độ lệch thích nghi số nguyên x16 (α = 1/8, S=3) qua QC hai tầng PurpleAir, xuất song song <strong>APB3</strong> (SoC) &amp; <strong>UART 115200</strong> (Tang Nano 9K).</p>
    </div>

    <div class="grid cols-4" style="margin-bottom:16px">
      <div class="kpi-box"><div class="kpi-label">MAE CAMS → FUSED (S=3)</div><div class="kpi-value" style="color:var(--emerald-bright)">15.89 → 4.73</div><div class="kpi-sub">µg/m³ trên 415 giờ kiểm định</div></div>
      <div class="kpi-box"><div class="kpi-label">UART VẬT LÝ</div><div class="kpi-value" style="color:var(--cyan)">140 / 140</div><div class="kpi-sub">0 mismatch trên Tang Nano 9K</div></div>
      <div class="kpi-box"><div class="kpi-label">FPGA RESOURCE</div><div class="kpi-value" style="color:var(--amber)">6% LUTs</div><div class="kpi-sub">490/8,640 LUT · Fmax 58.705 MHz</div></div>
      <div class="kpi-box"><div class="kpi-label">HYSTERESIS ALERT</div><div class="kpi-value" style="color:var(--rose)">≥ 35.375</div><div class="kpi-sub">Bật ≥ 566 (x16) · Tắt ≤ 512 (32.0)</div></div>
    </div>

    <div class="card" style="margin-bottom:16px">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px">
        <strong>Đáp ứng Dual-EMA &amp; Hiệu chỉnh x16 khi PM2.5 tăng đột biến / có spike nhiễu QC</strong>
        <span class="mono" style="font-size:11.5px;color:var(--muted)">Đỏ: Đo thô · Vàng: SMA · Xanh lá: Fused / EMA nhanh · Xanh dương: EMA chậm</span>
      </div>
      <div class="canvas-wrap">
        <svg viewBox="0 0 860 270" class="svg-chart" aria-label="Biểu đồ PM2.5 Dual EMA và Fused x16">
          <g stroke="rgba(148,198,173,0.14)" stroke-width="1">
            <line x1="50" y1="230" x2="830" y2="230"/><line x1="50" y1="180" x2="830" y2="180"/>
            <line x1="50" y1="130" x2="830" y2="130"/><line x1="50" y1="80" x2="830" y2="80"/><line x1="50" y1="30" x2="830" y2="30"/>
          </g>
          <line x1="50" y1="145" x2="830" y2="145" stroke="#f59e0b" stroke-dasharray="5 5" stroke-width="1.5"/>
          <text x="58" y="138" fill="#f59e0b" font-size="11" font-family="monospace">Alert Threshold &gt;= 35.375 ug/m3 (566 x16)</text>
          <polyline fill="none" stroke="#fb7185" stroke-width="2.5" stroke-dasharray="4 4" points="50,210 130,206 210,202 290,196 370,84 450,74 530,92 610,145 690,185 770,198 830,204"/>
          <polyline fill="none" stroke="#f59e0b" stroke-width="2.4" points="50,210 130,208 210,205 290,201 370,165 450,132 530,115 610,130 690,152 770,174 830,186"/>
          <polyline fill="none" stroke="#34d399" stroke-width="3.2" points="50,210 130,207 210,203 290,198 370,122 450,94 530,104 610,136 690,168 770,188 830,196"/>
          <polyline fill="none" stroke="#38bdf8" stroke-width="2.6" points="50,210 130,209 210,207 290,204 370,182 450,162 530,148 610,144 690,154 770,168 830,178"/>
        </svg>
      </div>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <h3>APB3 Register Map (10 thanh ghi SoC)</h3>
        <div class="table-wrap" style="margin-top:10px">
          <table>
            <thead><tr><th>Offset</th><th>Register</th><th>Access</th><th>Chức năng</th></tr></thead>
            <tbody>
              <tr><td class="mono" style="color:var(--emerald-bright)">0x00</td><td class="mono">IP_ID</td><td class="mono">RO</td><td>0x504D3235 ("PM25")</td></tr>
              <tr><td class="mono" style="color:var(--emerald-bright)">0x08</td><td class="mono">CONTROL</td><td class="mono">RW/CMD</td><td>PROCESS, SAMPLE_VALID, QC_OK</td></tr>
              <tr><td class="mono" style="color:var(--emerald-bright)">0x0C / 0x10</td><td class="mono">CAMS / PA_X16</td><td class="mono">RW</td><td>Giá trị đầu vào số nguyên x16</td></tr>
              <tr><td class="mono" style="color:var(--emerald-bright)">0x18</td><td class="mono">STATUS</td><td class="mono">RO</td><td>BUSY, DONE, ACCEPTED, ALERT, LEVEL</td></tr>
              <tr><td class="mono" style="color:var(--emerald-bright)">0x1C / 0x20</td><td class="mono">RESULT / BIAS</td><td class="mono">RO</td><td>Fused pF[t] &amp; Bias b[t+1]</td></tr>
              <tr><td class="mono" style="color:var(--emerald-bright)">0x24</td><td class="mono">CONFIG</td><td class="mono">RO</td><td>0x1003 (alpha_shift S=3, scale x16)</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h3>Benchmark Hệ số S=2..6 (415 giờ kiểm định)</h3>
        <div class="table-wrap" style="margin-top:10px">
          <table>
            <thead><tr><th>S</th><th>α</th><th>MAE</th><th>RMSE</th><th>Std (x16)</th></tr></thead>
            <tbody>
              <tr><td class="mono">2</td><td class="mono">1/4</td><td class="mono">4.2633</td><td class="mono">6.0729</td><td class="mono">71.23</td></tr>
              <tr class="row-active"><td class="mono">3 ★</td><td class="mono">1/8</td><td class="mono">4.7259</td><td class="mono">6.7801</td><td class="mono">51.75</td></tr>
              <tr><td class="mono">4</td><td class="mono">1/16</td><td class="mono">4.9440</td><td class="mono">7.1817</td><td class="mono">36.46</td></tr>
              <tr><td class="mono">5</td><td class="mono">1/32</td><td class="mono">5.3190</td><td class="mono">7.4608</td><td class="mono">26.64</td></tr>
              <tr><td class="mono">6</td><td class="mono">1/64</td><td class="mono">6.0211</td><td class="mono">7.9180</td><td class="mono">18.63</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    """

    smartt = """
    <div class="lab-header">
      <div class="chip-row" style="margin-top:0;margin-bottom:10px">
        <span class="chip chip-cyan">Bách Khoa Innovation 2026 · Round 2</span>
        <span class="chip chip-emerald">Team BKUIT (HCMUT · UIT · RMIT)</span>
        <span class="chip chip-amber">ESP32 + ADS1115 + React/TanStack + SQLite</span>
      </div>
      <h2>SmartT — Fuel Monitoring &amp; Fleet Telemetry Console</h2>
      <p>Trust The Signal: kết hợp mức nhiên liệu, khóa điện (Ignition), chuyển động IMU và GPS trong một luồng telemetry thống nhất: <strong>Read → Stabilize (Median + EMA) → Classify → Review</strong>.</p>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <div style="display:flex;justify-content:space-between;margin-bottom:10px">
          <strong>Lọc sóng sánh ADS1115 (Raw vàng đứt vs Stabilized xanh cyan)</strong>
        </div>
        <div class="canvas-wrap">
          <svg viewBox="0 0 640 220" class="svg-chart" aria-label="Biểu đồ SmartT lọc nhiên liệu">
            <g stroke="rgba(148,198,173,0.14)" stroke-width="1">
              <line x1="40" y1="190" x2="620" y2="190"/><line x1="40" y1="140" x2="620" y2="140"/>
              <line x1="40" y1="90" x2="620" y2="90"/><line x1="40" y1="40" x2="620" y2="40"/>
            </g>
            <polyline fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="3 3" points="40,80 90,65 140,94 190,72 240,96 290,145 340,152 390,148 450,154 520,156 620,160"/>
            <polyline fill="none" stroke="#38bdf8" stroke-width="3" points="40,80 110,82 180,85 240,88 285,112 330,142 390,149 480,154 620,159"/>
            <circle cx="285" cy="112" r="5" fill="#fb7185"/>
            <text x="296" y="106" fill="#fb7185" font-size="11" font-family="monospace">Event: Sudden Drop (Ignition OFF)</text>
          </svg>
        </div>
      </div>

      <div class="card">
        <h3>4 Bề mặt kiến trúc hệ thống SmartT</h3>
        <ul style="margin:10px 0 0 18px;color:var(--text-soft);font-size:13.5px">
          <li><strong>SmartT_Core_Demo:</strong> Firmware ESP32 đọc ADS1115, lọc Median/EMA, phát hiện sự kiện &amp; hiển thị OLED.</li>
          <li><strong>server/app.py:</strong> Python + SQLite Telemetry API (<code>/api/health</code>, <code>/api/latest</code>, <code>/api/history</code>, <code>/api/events</code>, <code>/api/ingest</code>).</li>
          <li><strong>apps/website &amp; apps/dashboard:</strong> Giao diện React + TanStack Start + Recharts cho đội xe.</li>
        </ul>
      </div>
    </div>
    """

    vibration = """
    <div class="lab-header">
      <div class="chip-row" style="margin-top:0;margin-bottom:10px">
        <span class="chip chip-amber">CE339 Group N06 · Topic E2</span>
        <span class="chip chip-emerald">ESP32 + MPU6050 (1 kHz)</span>
        <span class="chip chip-cyan">MQTT + FastAPI + SQLite</span>
      </div>
      <h2>Edge Vibration &amp; FFT Condition Monitor</h2>
      <p>Nâng cấp dashboard giám sát rung động quạt/động cơ: tính RMS, Absolute Peak, Crest Factor và năng lượng phổ <strong>1x (20–30 Hz)</strong> / <strong>2x (45–55 Hz)</strong> qua MQTT.</p>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <strong>Phổ FFT minh họa: Imbalance (25 Hz) &amp; Loose Mounting (50 Hz)</strong>
        <div class="canvas-wrap" style="margin-top:10px">
          <svg viewBox="0 0 640 210" class="svg-chart" aria-label="Biểu đồ phổ FFT rung động">
            <g stroke="rgba(148,198,173,0.14)" stroke-width="1">
              <line x1="40" y1="180" x2="620" y2="180"/><line x1="40" y1="130" x2="620" y2="130"/>
              <line x1="40" y1="80" x2="620" y2="80"/><line x1="40" y1="30" x2="620" y2="30"/>
            </g>
            <rect x="70" y="164" width="24" height="16" fill="#38bdf8"/><text x="68" y="196" fill="#8aa599" font-size="10" font-family="monospace">10Hz</text>
            <rect x="170" y="122" width="24" height="58" fill="#f59e0b"/><text x="166" y="196" fill="#f59e0b" font-size="10" font-family="monospace">25Hz (1x)</text>
            <rect x="270" y="168" width="24" height="12" fill="#38bdf8"/><text x="268" y="196" fill="#8aa599" font-size="10" font-family="monospace">35Hz</text>
            <rect x="370" y="42" width="24" height="138" fill="#fb7185"/><text x="364" y="196" fill="#fb7185" font-size="10" font-family="monospace">50Hz (2x)</text>
            <rect x="470" y="170" width="24" height="10" fill="#38bdf8"/><text x="468" y="196" fill="#8aa599" font-size="10" font-family="monospace">65Hz</text>
            <rect x="550" y="172" width="24" height="8" fill="#38bdf8"/><text x="548" y="196" fill="#8aa599" font-size="10" font-family="monospace">75Hz</text>
          </svg>
        </div>
      </div>
      <div class="card">
        <h3>MQTT Interface Contract &amp; Verification</h3>
        <div class="terminal" style="margin-top:10px">Topic base: ce339/N06/e2/esp32-01
  /telemetry  -&gt; QoS 0 (RMS, Peak, Crest, FFT 1x/2x)
  /status     -&gt; QoS 0/1 retained + Last Will
  /cmd / /ack -&gt; Command ID, 15s TTL, duplicate caching

Tests: 25 Python tests + host-compiled C logic PASS</div>
      </div>
    </div>
    """

    wildrift = """
    <div class="lab-header">
      <div class="chip-row" style="margin-top:0;margin-bottom:10px">
        <span class="chip chip-rose">Patch 7.3f · Center Stage</span>
        <span class="chip chip-amber">Crit 200% / 230% · AS Cap 3.00/s</span>
        <span class="chip chip-cyan">Ported from D:/Game/Wildrift</span>
      </div>
      <h2>Wild Rift Meta, Bài Dị &amp; DPS Lab (Patch 7.3f)</h2>
      <p>Tổng hợp số liệu thực Server Trung Quốc (<code>lolm.qq.com</code>), cặp Botlane bài dị/meta chuẩn và cuộc đua Clear Rừng 6 bãi trước mốc Cua <strong>1:25</strong>.</p>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <h3>Top Botlane Combos (Patch 7.3f)</h3>
        <div class="table-wrap" style="margin-top:10px">
          <table>
            <thead><tr><th>Cặp Botlane</th><th>WR</th><th>Trang bị cốt lõi 7.3f</th></tr></thead>
            <tbody>
              <tr><td><strong>Seraphine + Sona</strong></td><td class="mono" style="color:var(--emerald-bright)">55.1%</td><td>Echoes of Helia + Diadem of Songs</td></tr>
              <tr><td><strong>Jarvan IV + Swain</strong></td><td class="mono" style="color:var(--emerald-bright)">54.4%</td><td>Nhật Thực / Trượng Trường Sinh + Zhonya</td></tr>
              <tr><td><strong>Nilah + Senna</strong></td><td class="mono" style="color:var(--emerald-bright)">54.2%</td><td>Nỏ Tử Thủ + Vô Cực Kiếm (230%)</td></tr>
              <tr><td><strong>Lucian + Galio</strong></td><td class="mono" style="color:var(--emerald-bright)">53.9%</td><td>Yun Tal Wildarrows + Lưỡi Hái</td></tr>
              <tr><td><strong>Caitlyn + Zilean</strong></td><td class="mono" style="color:var(--emerald-bright)">53.9%</td><td>Hexoptics C44 + Đại Bác Liên Thanh</td></tr>
              <tr><td><strong>Lucian + Braum</strong></td><td class="mono" style="color:var(--cyan)">53.3%</td><td>Yun Tal + Băng Giáp / Iron Solari</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h3>Tốc độ Clear Rừng 6 Bãi (Mốc Cua 1:25)</h3>
        <div class="table-wrap" style="margin-top:10px">
          <table>
            <thead><tr><th>Tướng Rừng</th><th>Clear</th><th>HP</th><th>WR CN</th></tr></thead>
            <tbody>
              <tr><td><strong>Brand (Bài dị)</strong></td><td class="mono" style="color:var(--emerald-bright)">1:18</td><td class="mono">82%</td><td class="mono">53.1%</td></tr>
              <tr><td><strong>Nidalee</strong></td><td class="mono" style="color:var(--emerald-bright)">1:19</td><td class="mono">85%</td><td class="mono">53.6%</td></tr>
              <tr><td><strong>Vi / Nautilus</strong></td><td class="mono">1:20–1:21</td><td class="mono">88–90%</td><td class="mono">52.6%</td></tr>
              <tr><td><strong>Shen (Bài dị CN)</strong></td><td class="mono">1:24</td><td class="mono">91%</td><td class="mono" style="color:var(--amber)">55.2%</td></tr>
              <tr><td><strong>Rammus (Top WR)</strong></td><td class="mono">1:25</td><td class="mono">89%</td><td class="mono" style="color:var(--amber)">56.1%</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    """

    silicon = """
    <div class="lab-header">
      <div class="chip-row" style="margin-top:0;margin-bottom:10px">
        <span class="chip chip-emerald">CE213 · RV32I 5-Stage</span>
        <span class="chip chip-cyan">CE206 · MOESI N-Core</span>
        <span class="chip chip-violet">Software &amp; AI Notes</span>
      </div>
      <h2>Silicon Architecture &amp; Project Archive</h2>
      <p>Kiến trúc 5 tầng <strong>RISC-V RV32I</strong> (Forwarding &amp; Load-Use Hazard), bộ điều khiển <strong>MOESI Cache Coherence</strong> (319 checks, 0 errors), cùng kho công cụ phần mềm &amp; ghi chú Gemini Business.</p>
    </div>

    <div class="grid cols-2">
      <div class="card">
        <h3>RISC-V RV32I 5-Stage Pipeline (Hazard Sequence)</h3>
        <div class="pipeline-stages">
          <div class="stage-box"><div class="stage-name">IF</div><div class="stage-inst">SUB x5,x3,x6</div><div class="stage-note">Active</div></div>
          <div class="stage-box fwd"><div class="stage-name">ID</div><div class="stage-inst">ADD x3,x1,x4</div><div class="stage-note">MEM/WB Fwd</div></div>
          <div class="stage-box stall"><div class="stage-name">EX</div><div class="stage-inst">BUBBLE (NOP)</div><div class="stage-note">Load-Use Stall</div></div>
          <div class="stage-box"><div class="stage-name">MEM</div><div class="stage-inst">LW x1,0(x2)</div><div class="stage-note">Data Ready</div></div>
          <div class="stage-box"><div class="stage-name">WB</div><div class="stage-inst">IDLE</div><div class="stage-note">—</div></div>
        </div>
        <div class="terminal">MOESI Directory Controller (CE206 DA2):
• Cache states: I, E, M, S, O | Directory: UN, SH, EX
• Smoke test: N = 2 / 4 / 8 / 16 cores | 319 checks, 0 errors</div>
      </div>

      <div class="card">
        <h3>Kho Công Cụ &amp; Ghi Chú Gemini Business</h3>
        <ul style="margin:10px 0 0 18px;color:var(--text-soft);font-size:13.5px">
          <li><strong>Core Keeper v1.3 Editor:</strong> Python 3.13 + PyQt5 + Brotli D3D11 compute shader map (1,927 items, 130 slots).</li>
          <li><strong>Ôn tập Luật Thanh tra &amp; Đất đai:</strong> <a href="https://greeenyb.github.io/ontap-luat-thanhtra-datdai-2025/" target="_blank" rel="noopener">Web trắc nghiệm 570 câu ↗</a>.</li>
          <li><strong>IE106 UI Audit &amp; UIT Car Racing:</strong> Nghiên cứu TMĐT Ananas/Arora &amp; DeepLab segmentation MASK120/160.</li>
          <li><strong>Gemini Business &amp; greenyb.cv:</strong> Tạo email chuyển tiếp <code>admin@greenyb.cv</code> để kích hoạt trial 30 ngày tại <code>business.gemini.google</code> hoặc xác thực TXT/MX Google Workspace; dùng <code>.edu.vn</code> nếu cần gói Sinh viên Google AI Pro 1 năm.</li>
        </ul>
      </div>
    </div>
    """

    return {
        "<!--STATIC_HUB-->": hub.strip(),
        "<!--STATIC_PM25-->": pm25.strip(),
        "<!--STATIC_SMARTT-->": smartt.strip(),
        "<!--STATIC_VIBRATION-->": vibration.strip(),
        "<!--STATIC_WILDRIFT-->": wildrift.strip(),
        "<!--STATIC_SILICON-->": silicon.strip(),
    }
