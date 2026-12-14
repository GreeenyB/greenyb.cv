# greenyb.cv — Unified Engineering Hub & Interactive Project Labs

Website cá nhân & tổ hợp các web lab tương tác của **Trần Minh Nhật (`GreeenyB`)**, tổng hợp và nâng cấp từ các dự án thực tế tại UIT và cá nhân:

- **Hub & Harvard CV (`#hub`)**: Thông tin học thuật (UIT CE K23, GPA 8.0/10, TOEIC 970/990), portfolio dự án RTL/VLSI/Embedded/Software, và chế độ xuất PDF Harvard Resume (`Ctrl+P`).
- **PM2.5 FPGA & Dual-EMA Lab (`#pm25`)**: Nâng cấp từ `sma_ema_dual_ema_analysis.html` với bộ mô phỏng x16 causal adaptive-bias (`S=2..6`), QC 2 tầng, bảng thông số Tang Nano 9K và thanh ghi APB3.
- **SmartT Fleet Telemetry (`#smartt`)**: Console mô phỏng bộ lọc Median+EMA chống sóng sánh và phân loại sự kiện nhiên liệu (Bách Khoa Innovation 2026 — Team BKUIT).
- **Edge Vibration FFT Monitor (`#vibration`)**: Trình mô phỏng rung động 1 kHz (Normal / Imbalance 25 Hz / Loose 50 Hz) + phổ FFT 20–30 Hz & 45–55 Hz (CE339).
- **Wild Rift 7.3f Meta & DPS Lab (`#wildrift`)**: Bộ tính DPS theo cấp độ 1–15 (Crit 200%/230%, AS cap 3.00/s), so sánh Build A vs Build B, botlane combos và tốc độ clear rừng 1:25.
- **Silicon Sandbox & Archive (`#silicon`)**: Bộ chạy từng chu kỳ pipeline RISC-V RV32I 5 tầng (Forwarding/Stall), mô phỏng MOESI Directory Cache Coherence, cùng tổng hợp Core Keeper v1.3 Editor, IE106, UIT Car Racing và ghi chú Gemini Business.

## Build & Verify Local

```powershell
python scripts/build.py
python scripts/verify.py
```

File xem trực tiếp trên máy: `dist/index.html`  
File template chuẩn Liquid cho Ola.cv: `dist/ola-template.html`

## Deploy lên Ola.cv

```powershell
$env:OLA_CV_API_TOKEN = "<your-ola-cv-bearer-token>"
python scripts/deploy.py
```
