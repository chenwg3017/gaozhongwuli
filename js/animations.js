/**
 * 北京高中物理 - 交互式动画引擎
 * Physics Animation Engine for Beijing High School Physics
 */

// Canvas roundRect polyfill for older browsers
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
    if (typeof r === 'number') r = { tl: r, tr: r, br: r, bl: r };
    this.beginPath();
    this.moveTo(x + r.tl, y);
    this.lineTo(x + w - r.tr, y);
    this.quadraticCurveTo(x + w, y, x + w, y + r.tr);
    this.lineTo(x + w, y + h - r.br);
    this.quadraticCurveTo(x + w, y + h, x + w - r.br, y + h);
    this.lineTo(x + r.bl, y + h);
    this.quadraticCurveTo(x, y + h, x, y + h - r.bl);
    this.lineTo(x, y + r.tl);
    this.quadraticCurveTo(x, y, x + r.tl, y);
    this.closePath();
  };
}

class PhysicsAnimations {

  /**
   * 1. 匀变速直线运动 - 位移-时间 / 速度-时间 联动动画
   * Uniformly Accelerated Linear Motion
   */
  static uniformAcceleration(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const canvas = document.createElement('canvas');
    const width = container.clientWidth;
    const height = 400;
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    let animId;
    let t = 0;
    let running = true;
    let v0 = 0;     // 初速度
    let a = 2;      // 加速度

    const margin = { top: 30, right: 30, bottom: 50, left: 60 };
    const pw = width - margin.left - margin.right;
    const ph = height - margin.top - margin.bottom;

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fafbfc';
      ctx.fillRect(0, 0, width, height);

      const maxT = 10;
      const maxV = v0 + a * maxT;
      const maxS = v0 * maxT + 0.5 * a * maxT * maxT;
      const vScale = ph / (maxV * 1.2);
      const sScale = ph / (maxS * 1.2);
      const tScale = pw / maxT;

      // Grid
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 0.5;
      for (let i = 0; i <= 10; i++) {
        const y = margin.top + (ph / 10) * i;
        ctx.beginPath();
        ctx.moveTo(margin.left, y);
        ctx.lineTo(margin.left + pw, y);
        ctx.stroke();
      }
      for (let i = 0; i <= 10; i++) {
        const x = margin.left + (pw / 10) * i;
        ctx.beginPath();
        ctx.moveTo(x, margin.top);
        ctx.lineTo(x, margin.top + ph);
        ctx.stroke();
      }

      // Axes
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      // Y axis
      ctx.moveTo(margin.left, margin.top);
      ctx.lineTo(margin.left, margin.top + ph);
      // X axis
      ctx.moveTo(margin.left, margin.top + ph);
      ctx.lineTo(margin.left + pw, margin.top + ph);
      ctx.stroke();

      // Labels
      ctx.fillStyle = '#6b7280';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('时间 t (s)', margin.left + pw/2, margin.top + ph + 35);
      ctx.save();
      ctx.translate(margin.left - 40, margin.top + ph/2);
      ctx.rotate(-Math.PI/2);
      ctx.fillText('v (m/s) / s (m)', -60, 0);
      ctx.restore();

      // Draw v-t curve (blue)
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const ct = (i / 200) * maxT;
        const cv = v0 + a * ct;
        const cx = margin.left + ct * tScale;
        const cy = margin.top + ph - cv * vScale;
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.stroke();

      // Draw s-t curve (orange)
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const ct = (i / 200) * maxT;
        const cs = v0 * ct + 0.5 * a * ct * ct;
        const cx = margin.left + ct * tScale;
        const cy = margin.top + ph - cs * sScale;
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Current point
      const px = margin.left + t * tScale;
      const pv = v0 + a * t;
      const ps = v0 * t + 0.5 * a * t * t;
      const py_v = margin.top + ph - pv * vScale;
      const py_s = margin.top + ph - ps * sScale;

      // Dots
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.arc(px, py_v, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(px, py_s, 5, 0, Math.PI * 2);
      ctx.fill();

      // Info text
      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 13px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(`t = ${t.toFixed(1)}s | v = ${pv.toFixed(1)} m/s | s = ${ps.toFixed(1)} m`, margin.left + 10, margin.top + 18);

      // Legend
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(margin.left + pw - 160, margin.top + 6, 12, 3);
      ctx.fillStyle = '#1f2937';
      ctx.font = '11px system-ui';
      ctx.fillText('v-t (速度)', margin.left + pw - 142, margin.top + 13);

      ctx.fillStyle = '#f97316';
      ctx.fillRect(margin.left + pw - 70, margin.top + 6, 12, 3);
      ctx.fillText('s-t (位移)', margin.left + pw - 52, margin.top + 13);

      // Moving car visualization
      const carX = 30 + (ps / maxS) * (width - 120);
      const carY = height - 55;
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.roundRect(carX, carY - 14, 40, 20, 4);
      ctx.fill();
      ctx.fillStyle = '#60a5fa';
      ctx.beginPath();
      ctx.roundRect(carX + 25, carY - 22, 18, 10, [2, 4, 2, 2]);
      ctx.fill();
      // Wheels
      ctx.fillStyle = '#374151';
      ctx.beginPath();
      ctx.arc(carX + 8, carY + 8, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(carX + 30, carY + 8, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    function animate() {
      if (!running) return;
      t += 0.05;
      if (t > 10) t = 0;
      draw();
      animId = requestAnimationFrame(animate);
    }

    // Controls
    const controls = document.createElement('div');
    controls.className = 'animation-controls';
    controls.innerHTML = `
      <label>初速度 v₀: <span id="${containerId}-v0-val">0</span> m/s</label>
      <input type="range" id="${containerId}-v0" min="0" max="20" value="0" step="1">
      <label>加速度 a: <span id="${containerId}-a-val">2</span> m/s²</label>
      <input type="range" id="${containerId}-a" min="0.5" max="10" value="2" step="0.5">
      <button class="btn" id="${containerId}-play">⏯ 暂停</button>
      <button class="btn" id="${containerId}-reset">↺ 重置</button>
    `;

    container.innerHTML = '';
    const animDiv = document.createElement('div');
    animDiv.className = 'animation-container';
    const title = document.createElement('div');
    title.className = 'animation-title';
    title.innerHTML = '<span class="dot"></span> 匀变速直线运动 — v-t图与s-t图联动';
    animDiv.appendChild(title);
    animDiv.appendChild(canvas);
    animDiv.appendChild(controls);
    container.appendChild(animDiv);

    // Bind events
    document.getElementById(`${containerId}-v0`).addEventListener('input', function() {
      v0 = parseInt(this.value);
      document.getElementById(`${containerId}-v0-val`).textContent = v0;
    });
    document.getElementById(`${containerId}-a`).addEventListener('input', function() {
      a = parseFloat(this.value);
      document.getElementById(`${containerId}-a-val`).textContent = a;
    });
    document.getElementById(`${containerId}-play`).addEventListener('click', function() {
      running = !running;
      this.textContent = running ? '⏯ 暂停' : '▶ 播放';
      if (running) animate();
    });
    document.getElementById(`${containerId}-reset`).addEventListener('click', function() {
      t = 0;
      draw();
    });

    draw();
    animate();

    return () => { running = false; cancelAnimationFrame(animId); };
  }

  /**
   * 2. 平抛运动模拟
   * Projectile Motion Simulation
   */
  static projectileMotion(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const canvas = document.createElement('canvas');
    const width = container.clientWidth;
    const height = 420;
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    let animId, running = true;
    let t = 0;
    let v0x = 8;
    let grav = 9.8;
    const groundY = height - 40;
    const startX = 50;
    const startY = 60;
    const scale = 5; // pixels per meter

    let trail = [];

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fafbfc';
      ctx.fillRect(0, 0, width, height);

      // Ground
      ctx.fillStyle = '#d1d5db';
      ctx.fillRect(0, groundY, width, height - groundY);
      ctx.strokeStyle = '#9ca3af';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(width, groundY);
      ctx.stroke();
      ctx.fillStyle = '#6b7280';
      ctx.font = '11px system-ui';
      ctx.fillText('地面', width - 40, groundY - 6);

      // Coordinate axes
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 0.8;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.lineTo(startX, groundY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(width, startY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Trail
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      for (let i = 0; i < trail.length; i++) {
        const p = trail[i];
        const px = startX + p.x * scale;
        const py = startY + p.y * scale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Calculate position
      const x = v0x * t;
      const y = 0.5 * grav * t * t;
      const px = startX + x * scale;
      const py = startY + y * scale;

      // Ball
      const gradient = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, 10);
      gradient.addColorStop(0, '#fbbf24');
      gradient.addColorStop(1, '#ea580c');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c2410c';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Velocity vector
      const vx = v0x;
      const vy = grav * t;
      const vLen = Math.sqrt(vx * vx + vy * vy);
      const vAngle = Math.atan2(vy, vx);

      // Horizontal velocity (blue)
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + vx * 4, py);
      ctx.stroke();
      drawArrowHead(ctx, px + vx * 4, py, 0, '#3b82f6');

      // Vertical velocity (red)
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, py + vy * 4);
      ctx.stroke();
      drawArrowHead(ctx, px, py + vy * 4, Math.PI/2, '#ef4444');

      // Info
      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 13px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(
        `t = ${t.toFixed(2)}s | x = ${x.toFixed(1)}m | y = ${y.toFixed(1)}m | v_y = ${vy.toFixed(1)} m/s`,
        14, 22
      );

      // Labels
      ctx.fillStyle = '#3b82f6';
      ctx.font = '11px system-ui';
      ctx.fillText(`vₓ = ${v0x} m/s (不变)`, px + vx * 4 + 4, py - 4);
      ctx.fillStyle = '#ef4444';
      ctx.fillText(`v_y = ${vy.toFixed(1)} m/s`, px - 50, py + vy * 4 + 14);

      // hit ground?
      if (py >= groundY) {
        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 14px system-ui';
        ctx.fillText('落地! 点击重置继续', px + 14, groundY - 20);
        const tLand = Math.sqrt(2 * (groundY - startY) / scale / grav);
        const xLand = v0x * tLand;
        ctx.fillText(`射程: ${xLand.toFixed(1)}m  时间: ${tLand.toFixed(2)}s`, px + 14, groundY - 40);
      }
    }

    function animate() {
      if (!running) return;
      const px = startX + v0x * t * scale;
      const py = startY + 0.5 * grav * t * t * scale;

      if (py < groundY) {
        trail.push({ x: v0x * t, y: 0.5 * grav * t * t });
        if (trail.length > 500) trail.shift();
        t += 0.03;
      }

      draw();
      animId = requestAnimationFrame(animate);
    }

    function reset() {
      t = 0;
      trail = [];
      running = true;
      document.getElementById(`${containerId}-play`).textContent = '⏯ 暂停';
    }

    const controls = document.createElement('div');
    controls.className = 'animation-controls';
    controls.innerHTML = `
      <label>初速度 v₀: <span id="${containerId}-v0-val">8</span> m/s</label>
      <input type="range" id="${containerId}-v0-slider" min="2" max="20" value="8" step="0.5">
      <label>重力 g: <span id="${containerId}-g-val">9.8</span> m/s²</label>
      <input type="range" id="${containerId}-g-slider" min="1" max="20" value="9.8" step="0.1">
      <button class="btn" id="${containerId}-play">⏯ 暂停</button>
      <button class="btn" id="${containerId}-reset">↺ 重置</button>
    `;

    container.innerHTML = '';
    const animDiv = document.createElement('div');
    animDiv.className = 'animation-container';
    const title = document.createElement('div');
    title.className = 'animation-title';
    title.innerHTML = '<span class="dot"></span> 平抛运动 — 运动的合成与分解';
    animDiv.appendChild(title);
    animDiv.appendChild(canvas);
    animDiv.appendChild(controls);
    container.appendChild(animDiv);

    document.getElementById(`${containerId}-v0-slider`).addEventListener('input', function() {
      v0x = parseFloat(this.value);
      document.getElementById(`${containerId}-v0-val`).textContent = v0x;
    });
    document.getElementById(`${containerId}-g-slider`).addEventListener('input', function() {
      grav = parseFloat(this.value);
      document.getElementById(`${containerId}-g-val`).textContent = grav;
    });
    document.getElementById(`${containerId}-play`).addEventListener('click', function() {
      running = !running;
      this.textContent = running ? '⏯ 暂停' : '▶ 播放';
      if (running) animate();
    });
    document.getElementById(`${containerId}-reset`).addEventListener('click', reset);

    draw();
    animate();

    return () => { running = false; cancelAnimationFrame(animId); };
  }

  /**
   * 3. 简谐运动 - 弹簧振子
   * Simple Harmonic Motion - Spring Oscillator
   */
  static springOscillator(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const canvas = document.createElement('canvas');
    const width = container.clientWidth;
    const height = 280;
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    let animId, running = true;
    let t = 0;
    let amplitude = 80;
    let omega = 2;
    const centerX = width / 2;
    const centerY = height / 2 + 20;

    function drawSpring(ctx, x1, y, x2, coils) {
      const len = x2 - x1;
      const coilW = len / coils;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      for (let i = 0; i < coils; i++) {
        const sx = x1 + coilW * i + coilW / 4;
        ctx.lineTo(sx, y - 8);
        ctx.lineTo(sx + coilW / 2, y + 8);
        ctx.lineTo(sx + coilW * 3 / 4, y);
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fafbfc';
      ctx.fillRect(0, 0, width, height);

      const displacement = amplitude * Math.sin(omega * t);
      const blockX = centerX + displacement;

      // Wall
      ctx.fillStyle = '#6b7280';
      ctx.fillRect(40, centerY - 50, 16, 100);

      // Spring
      const springStart = 56;
      const springEnd = blockX - 30;
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 3;
      drawSpring(ctx, springStart, centerY, springEnd, 12);
      ctx.stroke();

      // Equilibrium marker
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(centerX, centerY - 40);
      ctx.lineTo(centerX, centerY + 40);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('平衡位置', centerX, centerY - 46);

      // Block
      const gradient = ctx.createLinearGradient(blockX - 25, 0, blockX + 25, 0);
      gradient.addColorStop(0, '#3b82f6');
      gradient.addColorStop(0.5, '#60a5fa');
      gradient.addColorStop(1, '#3b82f6');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(blockX - 25, centerY - 25, 50, 50, 6);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('m', blockX, centerY + 5);

      // Direction arrow
      const arrowLen = displacement * 0.6;
      if (Math.abs(displacement) > 4) {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(blockX, centerY - 40);
        ctx.lineTo(blockX + arrowLen, centerY - 40);
        ctx.stroke();
        drawArrowHead(ctx, blockX + arrowLen, centerY - 40, arrowLen > 0 ? 0 : Math.PI, '#ef4444');
        ctx.fillStyle = '#ef4444';
        ctx.font = '11px system-ui';
        ctx.fillText(`F = -kx (回复力)`, blockX + arrowLen + (arrowLen > 0 ? 6 : -70), centerY - 44);
      }

      // Info
      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 13px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(
        `t = ${t.toFixed(2)}s | 位移 x = ${displacement.toFixed(1)} | 速度 v = ${(amplitude*omega*Math.cos(omega*t)).toFixed(1)}`,
        14, 24
      );
    }

    function animate() {
      if (!running) return;
      t += 0.03;
      draw();
      animId = requestAnimationFrame(animate);
    }

    const controls = document.createElement('div');
    controls.className = 'animation-controls';
    controls.innerHTML = `
      <label>振幅 A: <span id="${containerId}-amp-val">80</span></label>
      <input type="range" id="${containerId}-amp" min="20" max="150" value="80">
      <label>角频率 ω: <span id="${containerId}-omega-val">2.0</span></label>
      <input type="range" id="${containerId}-omega" min="0.5" max="5" value="2" step="0.1">
      <button class="btn" id="${containerId}-play">⏯ 暂停</button>
    `;

    container.innerHTML = '';
    const animDiv = document.createElement('div');
    animDiv.className = 'animation-container';
    const title = document.createElement('div');
    title.className = 'animation-title';
    title.innerHTML = '<span class="dot"></span> 简谐运动 — 弹簧振子 (Hooke\'s Law: F = -kx)';
    animDiv.appendChild(title);
    animDiv.appendChild(canvas);
    animDiv.appendChild(controls);
    container.appendChild(animDiv);

    document.getElementById(`${containerId}-amp`).addEventListener('input', function() {
      amplitude = parseInt(this.value);
      document.getElementById(`${containerId}-amp-val`).textContent = amplitude;
    });
    document.getElementById(`${containerId}-omega`).addEventListener('input', function() {
      omega = parseFloat(this.value);
      document.getElementById(`${containerId}-omega-val`).textContent = omega.toFixed(1);
    });
    document.getElementById(`${containerId}-play`).addEventListener('click', function() {
      running = !running;
      this.textContent = running ? '⏯ 暂停' : '▶ 播放';
      if (running) animate();
    });

    draw();
    animate();

    return () => { running = false; cancelAnimationFrame(animId); };
  }

  /**
   * 4. 波的传播 - 横波动画
   * Wave Propagation - Transverse Wave
   */
  static wavePropagation(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const canvas = document.createElement('canvas');
    const width = container.clientWidth;
    const height = 300;
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    let animId, running = true;
    let t = 0;
    let amplitude = 50;
    let wavelength = 120;
    let frequency = 1.5;
    const centerY = height / 2 + 20;

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fafbfc';
      ctx.fillRect(0, 0, width, height);

      // Equilibrium line
      ctx.strokeStyle = '#d1d5db';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(30, centerY);
      ctx.lineTo(width - 30, centerY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Wave
      ctx.strokeStyle = '#8b5cf6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 30; x < width - 30; x += 2) {
        const y = centerY + amplitude * Math.sin((2 * Math.PI / wavelength) * x - 2 * Math.PI * frequency * t);
        if (x === 30) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowColor = 'rgba(139, 92, 246, 0.3)';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Particles
      for (let x = 30; x < width - 30; x += 20) {
        const y = centerY + amplitude * Math.sin((2 * Math.PI / wavelength) * x - 2 * Math.PI * frequency * t);
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 6);
        gradient.addColorStop(0, '#c4b5fd');
        gradient.addColorStop(0.5, '#8b5cf6');
        gradient.addColorStop(1, 'rgba(139,92,246,0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();

        // vertical line to show particle motion
        ctx.strokeStyle = 'rgba(139,92,246,0.2)';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(x, centerY - amplitude - 10);
        ctx.lineTo(x, centerY + amplitude + 10);
        ctx.stroke();
      }

      // Wavelength annotation
      if (wavelength > 40) {
        const annotX = 80;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(annotX, centerY - amplitude - 30);
        ctx.lineTo(annotX + wavelength, centerY - amplitude - 30);
        ctx.stroke();
        // arrows
        ctx.beginPath();
        ctx.moveTo(annotX, centerY - amplitude - 34);
        ctx.lineTo(annotX + 6, centerY - amplitude - 30);
        ctx.lineTo(annotX, centerY - amplitude - 26);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(annotX + wavelength, centerY - amplitude - 34);
        ctx.lineTo(annotX + wavelength - 6, centerY - amplitude - 30);
        ctx.lineTo(annotX + wavelength, centerY - amplitude - 26);
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 11px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(`λ = ${wavelength}`, annotX + wavelength/2, centerY - amplitude - 36);
      }

      // Info
      const v = wavelength * frequency;
      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 13px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(
        `λ = ${wavelength} | f = ${frequency.toFixed(1)} Hz | 波速 v = λf = ${v.toFixed(0)} | T = ${(1/frequency).toFixed(2)}s`,
        14, 22
      );
    }

    function animate() {
      if (!running) return;
      t += 0.016;
      draw();
      animId = requestAnimationFrame(animate);
    }

    const controls = document.createElement('div');
    controls.className = 'animation-controls';
    controls.innerHTML = `
      <label>振幅: <span id="${containerId}-amp-val">50</span></label>
      <input type="range" id="${containerId}-amp" min="10" max="100" value="50">
      <label>波长 λ: <span id="${containerId}-wl-val">120</span></label>
      <input type="range" id="${containerId}-wl" min="40" max="300" value="120">
      <label>频率 f: <span id="${containerId}-freq-val">1.5</span> Hz</label>
      <input type="range" id="${containerId}-freq" min="0.2" max="4" value="1.5" step="0.1">
      <button class="btn" id="${containerId}-play">⏯ 暂停</button>
    `;

    container.innerHTML = '';
    const animDiv = document.createElement('div');
    animDiv.className = 'animation-container';
    const title = document.createElement('div');
    title.className = 'animation-title';
    title.innerHTML = '<span class="dot"></span> 机械波 — 横波传播 (v = λf)';
    animDiv.appendChild(title);
    animDiv.appendChild(canvas);
    animDiv.appendChild(controls);
    container.appendChild(animDiv);

    document.getElementById(`${containerId}-amp`).addEventListener('input', function() {
      amplitude = parseInt(this.value);
      document.getElementById(`${containerId}-amp-val`).textContent = amplitude;
    });
    document.getElementById(`${containerId}-wl`).addEventListener('input', function() {
      wavelength = parseInt(this.value);
      document.getElementById(`${containerId}-wl-val`).textContent = wavelength;
    });
    document.getElementById(`${containerId}-freq`).addEventListener('input', function() {
      frequency = parseFloat(this.value);
      document.getElementById(`${containerId}-freq-val`).textContent = frequency.toFixed(1);
    });
    document.getElementById(`${containerId}-play`).addEventListener('click', function() {
      running = !running;
      this.textContent = running ? '⏯ 暂停' : '▶ 播放';
      if (running) animate();
    });

    draw();
    animate();

    return () => { running = false; cancelAnimationFrame(animId); };
  }

  /**
   * 5. 匀速圆周运动
   * Uniform Circular Motion
   */
  static circularMotion(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const canvas = document.createElement('canvas');
    const width = container.clientWidth;
    const height = 380;
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    let animId, running = true;
    let angle = 0;
    let radius = 120;
    let omega = 1.5;
    const cx = width / 2;
    const cy = height / 2 + 10;

    let trail = [];

    function drawArrowHead(context, x, y, angle, color) {
      context.save();
      context.translate(x, y);
      context.rotate(angle);
      context.fillStyle = color;
      context.beginPath();
      context.moveTo(0, 0);
      context.lineTo(-8, -4);
      context.lineTo(-8, 4);
      context.closePath();
      context.fill();
      context.restore();
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fafbfc';
      ctx.fillRect(0, 0, width, height);

      const px = cx + radius * Math.cos(angle);
      const py = cy + radius * Math.sin(angle);

      // Circle
      ctx.strokeStyle = '#d1d5db';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Center
      ctx.fillStyle = '#6b7280';
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9ca3af';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('O', cx, cy - 10);

      // Radius line
      ctx.strokeStyle = '#9ca3af';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.setLineDash([]);

      // Trail
      if (trail.length > 1) {
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(trail[0].x, trail[0].y);
        for (let i = 1; i < trail.length; i++) {
          ctx.lineTo(trail[i].x, trail[i].y);
        }
        ctx.stroke();
      }

      // Velocity vector (tangent)
      const vx = -radius * omega * Math.sin(angle);
      const vy = radius * omega * Math.cos(angle);
      const vLen = Math.sqrt(vx * vx + vy * vy) * 0.15;
      const vAngle = Math.atan2(vy, vx);

      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + vLen * Math.cos(vAngle), py + vLen * Math.sin(vAngle));
      ctx.stroke();
      drawArrowHead(ctx, px + vLen * Math.cos(vAngle), py + vLen * Math.sin(vAngle), vAngle, '#ef4444');
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 11px system-ui';
      ctx.fillText('v (切线方向)', px + vLen * Math.cos(vAngle) + 12, py + vLen * Math.sin(vAngle) - 4);

      // Centripetal acceleration
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      const accLen = 35;
      ctx.lineTo(px - accLen * Math.cos(angle), py - accLen * Math.sin(angle));
      ctx.stroke();
      drawArrowHead(ctx, px - accLen * Math.cos(angle), py - accLen * Math.sin(angle), Math.PI + angle, '#3b82f6');
      ctx.fillStyle = '#3b82f6';
      ctx.font = 'bold 11px system-ui';
      ctx.fillText('aₙ (向心)', px - accLen * Math.cos(angle) - 55, py - accLen * Math.sin(angle));

      // Ball
      const gradient = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, 14);
      gradient.addColorStop(0, '#fbbf24');
      gradient.addColorStop(0.7, '#ea580c');
      gradient.addColorStop(1, '#9a3412');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Info
      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 13px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(
        `向心力 F = mω²r = mv²/r | ω = ${omega.toFixed(1)} rad/s | v = ${(omega*radius).toFixed(0)} m/s`,
        14, 22
      );
    }

    function animate() {
      if (!running) return;
      angle += omega * 0.03;
      if (angle > Math.PI * 2) angle -= Math.PI * 2;
      const px = cx + radius * Math.cos(angle);
      const py = cy + radius * Math.sin(angle);
      trail.push({ x: px, y: py });
      if (trail.length > 400) trail.shift();
      draw();
      animId = requestAnimationFrame(animate);
    }

    const controls = document.createElement('div');
    controls.className = 'animation-controls';
    controls.innerHTML = `
      <label>半径 r: <span id="${containerId}-r-val">120</span></label>
      <input type="range" id="${containerId}-r" min="40" max="160" value="120">
      <label>角速度 ω: <span id="${containerId}-omega-val">1.5</span></label>
      <input type="range" id="${containerId}-omega" min="0.3" max="4" value="1.5" step="0.1">
      <button class="btn" id="${containerId}-play">⏯ 暂停</button>
    `;

    container.innerHTML = '';
    const animDiv = document.createElement('div');
    animDiv.className = 'animation-container';
    const title = document.createElement('div');
    title.className = 'animation-title';
    title.innerHTML = '<span class="dot"></span> 匀速圆周运动 — 向心力与线速度方向';
    animDiv.appendChild(title);
    animDiv.appendChild(canvas);
    animDiv.appendChild(controls);
    container.appendChild(animDiv);

    document.getElementById(`${containerId}-r`).addEventListener('input', function() {
      radius = parseInt(this.value);
      document.getElementById(`${containerId}-r-val`).textContent = radius;
    });
    document.getElementById(`${containerId}-omega`).addEventListener('input', function() {
      omega = parseFloat(this.value);
      document.getElementById(`${containerId}-omega-val`).textContent = omega.toFixed(1);
    });
    document.getElementById(`${containerId}-play`).addEventListener('click', function() {
      running = !running;
      this.textContent = running ? '⏯ 暂停' : '▶ 播放';
      if (running) animate();
    });

    draw();
    animate();

    return () => { running = false; cancelAnimationFrame(animId); };
  }

  /**
   * 6. 光的折射
   * Refraction of Light - Snell's Law
   */
  static refraction(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const canvas = document.createElement('canvas');
    const width = container.clientWidth;
    const height = 360;
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    let incidentAngle = 45 * Math.PI / 180;
    let n1 = 1.0, n2 = 1.5;

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fafbfc';
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const interfaceY = height / 2 + 20;

      // Upper medium
      ctx.fillStyle = 'rgba(219, 234, 254, 0.4)';
      ctx.fillRect(0, 0, width, interfaceY);
      ctx.fillStyle = '#1e40af';
      ctx.font = '12px system-ui';
      ctx.textAlign = 'right';
      ctx.fillText(`介质1: 空气 (n₁ = ${n1.toFixed(1)})`, width - 20, 24);

      // Lower medium
      ctx.fillStyle = 'rgba(254, 243, 199, 0.3)';
      ctx.fillRect(0, interfaceY, width, height - interfaceY);
      ctx.fillStyle = '#92400e';
      ctx.fillText(`介质2: 玻璃 (n₂ = ${n2.toFixed(1)})`, width - 20, interfaceY + 22);

      // Interface
      ctx.strokeStyle = '#6b7280';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(40, interfaceY);
      ctx.lineTo(width - 40, interfaceY);
      ctx.stroke();

      // Normal
      ctx.strokeStyle = '#9ca3af';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, interfaceY - 140);
      ctx.lineTo(cx, interfaceY + 140);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#9ca3af';
      ctx.font = '10px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('法线', cx + 14, interfaceY - 8);

      // Incident ray
      const startX = cx - 200 * Math.sin(incidentAngle);
      const startY = interfaceY - 200 * Math.cos(incidentAngle);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(cx, interfaceY);
      ctx.stroke();
      drawArrowHead(ctx, (startX + cx) / 2, (startY + interfaceY) / 2,
        Math.atan2(interfaceY - startY, cx - startX), '#fbbf24');

      // Refracted ray
      const refractAngle = Math.asin((n1 / n2) * Math.sin(incidentAngle));
      const endX = cx + 200 * Math.sin(refractAngle);
      const endY = interfaceY + 200 * Math.cos(refractAngle);
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, interfaceY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      drawArrowHead(ctx, (cx + endX) / 2, (interfaceY + endY) / 2,
        Math.atan2(endY - interfaceY, endX - cx), '#f97316');

      // Reflected ray (partial)
      const reflX = cx + 140 * Math.sin(incidentAngle);
      const reflY = interfaceY - 140 * Math.cos(incidentAngle);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, interfaceY);
      ctx.lineTo(reflX, reflY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Angle arcs
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, interfaceY, 35, -Math.PI/2, -Math.PI/2 + incidentAngle, true);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 11px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(`θ₁ = ${(incidentAngle * 180 / Math.PI).toFixed(1)}°`, cx + 38, interfaceY - 14);

      ctx.strokeStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(cx, interfaceY, 35, Math.PI/2, Math.PI/2 - refractAngle, true);
      ctx.stroke();
      ctx.fillStyle = '#f97316';
      ctx.fillText(`θ₂ = ${(refractAngle * 180 / Math.PI).toFixed(1)}°`, cx + 38, interfaceY + 22);

      // Snell's law
      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 14px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(
        `Snell定律: n₁·sinθ₁ = n₂·sinθ₂ → sinθ₂ = ${(n1/n2*Math.sin(incidentAngle)).toFixed(3)}`,
        cx, height - 16
      );
    }

    const controls = document.createElement('div');
    controls.className = 'animation-controls';
    controls.innerHTML = `
      <label>入射角 θ₁: <span id="${containerId}-ang-val">45</span>°</label>
      <input type="range" id="${containerId}-ang" min="1" max="85" value="45">
      <label>n₂: <span id="${containerId}-n2-val">1.5</span></label>
      <input type="range" id="${containerId}-n2" min="1.0" max="2.5" value="1.5" step="0.1">
      <button class="btn" id="${containerId}-set-water">💧 水 (1.33)</button>
      <button class="btn" id="${containerId}-set-glass">🔍 玻璃 (1.5)</button>
      <button class="btn" id="${containerId}-set-diamond">💎 钻石 (2.42)</button>
    `;

    container.innerHTML = '';
    const animDiv = document.createElement('div');
    animDiv.className = 'animation-container';
    const title = document.createElement('div');
    title.className = 'animation-title';
    title.innerHTML = '<span class="dot"></span> 光的折射 — Snell折射定律';
    animDiv.appendChild(title);
    animDiv.appendChild(canvas);
    animDiv.appendChild(controls);
    container.appendChild(animDiv);

    document.getElementById(`${containerId}-ang`).addEventListener('input', function() {
      incidentAngle = parseInt(this.value) * Math.PI / 180;
      document.getElementById(`${containerId}-ang-val`).textContent = this.value;
      draw();
    });
    document.getElementById(`${containerId}-n2`).addEventListener('input', function() {
      n2 = parseFloat(this.value);
      document.getElementById(`${containerId}-n2-val`).textContent = n2.toFixed(2);
      draw();
    });
    document.getElementById(`${containerId}-set-water`).addEventListener('click', () => {
      n2 = 1.33;
      document.getElementById(`${containerId}-n2`).value = 1.3;
      document.getElementById(`${containerId}-n2-val`).textContent = '1.33';
      draw();
    });
    document.getElementById(`${containerId}-set-glass`).addEventListener('click', () => {
      n2 = 1.5;
      document.getElementById(`${containerId}-n2`).value = 1.5;
      document.getElementById(`${containerId}-n2-val`).textContent = '1.5';
      draw();
    });
    document.getElementById(`${containerId}-set-diamond`).addEventListener('click', () => {
      n2 = 2.42;
      document.getElementById(`${containerId}-n2`).value = 2.5;
      document.getElementById(`${containerId}-n2-val`).textContent = '2.42';
      draw();
    });

    draw();
    return () => {};
  }

  /**
   * 7. 带电粒子在磁场中的运动
   * Charged Particle in Magnetic Field
   */
  static particleInBField(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const canvas = document.createElement('canvas');
    const width = container.clientWidth;
    const height = 350;
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    let animId, running = true;
    let angle = 0;
    let radius = 80;
    let cx = width / 2, cy = height / 2;

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, width, height);

      // B field crosses (into page)
      ctx.fillStyle = 'rgba(147, 197, 253, 0.4)';
      ctx.font = '14px system-ui';
      for (let x = 50; x < width; x += 40) {
        for (let y = 30; y < height; y += 40) {
          ctx.fillText('⊗', x, y);
        }
      }
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = '12px system-ui';
      ctx.fillText('B (垂直纸面向里)', width - 140, 22);

      // Circle path
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Particle position
      const px = cx + radius * Math.cos(angle);
      const py = cy + radius * Math.sin(angle);

      // Velocity vector
      const vx = -Math.sin(angle);
      const vy = Math.cos(angle);

      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + vx * 30, py + vy * 30);
      ctx.stroke();
      drawArrowHead(ctx, px + vx * 30, py + vy * 30, Math.atan2(vy, vx), '#4ade80');

      // Lorentz force
      const fx = -Math.cos(angle);
      const fy = -Math.sin(angle);
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + fx * 25, py + fy * 25);
      ctx.stroke();
      drawArrowHead(ctx, px + fx * 25, py + fy * 25, Math.atan2(fy, fx), '#f87171');

      // Particle
      const gradient = ctx.createRadialGradient(px - 1, py - 1, 0, px, py, 10);
      gradient.addColorStop(0, '#fef08a');
      gradient.addColorStop(0.6, '#eab308');
      gradient.addColorStop(1, 'rgba(234,179,8,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('+q', px, py + 4);

      // Legend
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(16, height - 48, 12, 3);
      ctx.fillStyle = '#fff';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText('v (速度)', 32, height - 40);

      ctx.fillStyle = '#f87171';
      ctx.fillRect(16, height - 28, 12, 3);
      ctx.fillText('F (洛伦兹力)', 32, height - 20);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px system-ui';
      ctx.fillText(`r = mv/(qB)  T = 2πm/(qB) — 周期与速度无关!`, 16, height - 60);
    }

    function animate() {
      if (!running) return;
      angle += 0.025;
      if (angle > Math.PI * 2) angle -= Math.PI * 2;
      draw();
      animId = requestAnimationFrame(animate);
    }

    const controls = document.createElement('div');
    controls.className = 'animation-controls';
    controls.style.background = '#1e293b';
    controls.style.borderTopColor = '#334155';
    controls.innerHTML = `
      <label style="color:#94a3b8">轨道半径: <span id="${containerId}-r-val" style="color:#fff">80</span></label>
      <input type="range" id="${containerId}-r" min="20" max="150" value="80">
      <button class="btn" id="${containerId}-play" style="background:#334155;color:#fff;border-color:#475569">⏯ 暂停</button>
    `;

    container.innerHTML = '';
    const animDiv = document.createElement('div');
    animDiv.className = 'animation-container';
    const title = document.createElement('div');
    title.className = 'animation-title';
    title.style.background = '#1e293b';
    title.style.borderBottomColor = '#334155';
    title.style.color = '#e2e8f0';
    title.innerHTML = '<span class="dot"></span> 带电粒子在匀强磁场中的圆周运动 (洛伦兹力)';
    animDiv.appendChild(title);
    animDiv.appendChild(canvas);
    animDiv.appendChild(controls);
    container.appendChild(animDiv);

    document.getElementById(`${containerId}-r`).addEventListener('input', function() {
      radius = parseInt(this.value);
      document.getElementById(`${containerId}-r-val`).textContent = radius;
    });
    document.getElementById(`${containerId}-play`).addEventListener('click', function() {
      running = !running;
      this.textContent = running ? '⏯ 暂停' : '▶ 播放';
      if (running) animate();
    });

    draw();
    animate();

    return () => { running = false; cancelAnimationFrame(animId); };
  }

  /**
   * Initialize all animations on the page
   */
  static initAll() {
    const anims = [];
    const disposers = [];

    const add = (id, fn) => {
      const el = document.getElementById(id);
      if (el) disposers.push(fn(id));
    };

    // Wait for DOM
    setTimeout(() => {
      add('anim-uniform-accel', PhysicsAnimations.uniformAcceleration);
      add('anim-projectile', PhysicsAnimations.projectileMotion);
      add('anim-spring', PhysicsAnimations.springOscillator);
      add('anim-wave', PhysicsAnimations.wavePropagation);
      add('anim-circular', PhysicsAnimations.circularMotion);
      add('anim-refraction', PhysicsAnimations.refraction);
      add('anim-bfield', PhysicsAnimations.particleInBField);
    }, 100);

    return () => disposers.forEach(d => d());
  }
}

// Helper: draw arrow head
function drawArrowHead(ctx, x, y, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-10, -5);
  ctx.lineTo(-10, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// MathJax formula helper
function renderFormula(containerId, formula) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (window.MathJax) {
    el.textContent = formula;
    MathJax.typesetPromise([el]);
  } else {
    el.textContent = formula;
  }
}
