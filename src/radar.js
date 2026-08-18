// 2D SLAM Radar Mini-Map Canvas Renderer

export class Radar {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.sweepAngle = 0;
    this.range = 35; // Meters world scale
  }

  update(robotPos, robotHeading, artifacts, chargerPos) {
    if (!this.ctx || !this.canvas) return;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = (w / 2) / this.range;

    // Clear
    this.ctx.clearRect(0, 0, w, h);

    // Draw circular radar range rings
    this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
    this.ctx.lineWidth = 1;
    [0.33, 0.66, 1.0].forEach(r => {
      this.ctx.beginPath();
      this.ctx.arc(cx, cy, (w / 2 - 2) * r, 0, Math.PI * 2);
      this.ctx.stroke();
    });

    // Crosshairs
    this.ctx.beginPath();
    this.ctx.moveTo(cx, 0);
    this.ctx.lineTo(cx, h);
    this.ctx.moveTo(0, cy);
    this.ctx.lineTo(w, cy);
    this.ctx.stroke();

    // Rotating LiDAR Sweep beam
    this.sweepAngle += 0.05;
    const sweepGradient = this.ctx.createRadialGradient(cx, cy, 0, cx, cy, w / 2);
    sweepGradient.addColorStop(0, 'rgba(0, 240, 255, 0.4)');
    sweepGradient.addColorStop(1, 'rgba(0, 240, 255, 0.0)');

    this.ctx.save();
    this.ctx.translate(cx, cy);
    this.ctx.rotate(this.sweepAngle);
    this.ctx.fillStyle = sweepGradient;
    this.ctx.beginPath();
    this.ctx.moveTo(0, 0);
    this.ctx.arc(0, 0, w / 2, 0, 0.35);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.restore();

    // Draw Solar Charger blip
    if (chargerPos) {
      const dx = (chargerPos.x - robotPos.x) * scale;
      const dy = (chargerPos.z - robotPos.z) * scale;
      const dist = Math.hypot(dx, dy);
      if (dist < w / 2) {
        this.ctx.fillStyle = '#06d6a0';
        this.ctx.beginPath();
        this.ctx.arc(cx + dx, cy + dy, 4, 0, Math.PI * 2);
        this.ctx.fill();
      }
    }

    // Draw Artifacts blips
    artifacts.forEach(item => {
      const dx = (item.position.x - robotPos.x) * scale;
      const dy = (item.position.z - robotPos.z) * scale;
      const dist = Math.hypot(dx, dy);

      if (dist < w / 2) {
        this.ctx.fillStyle = item.discovered ? '#ffb703' : 'rgba(0, 240, 255, 0.8)';
        this.ctx.beginPath();
        this.ctx.arc(cx + dx, cy + dy, item.discovered ? 3 : 4, 0, Math.PI * 2);
        this.ctx.fill();

        // Pulsing glow for undiscovered
        if (!item.discovered) {
          this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.5)';
          this.ctx.beginPath();
          this.ctx.arc(cx + dx, cy + dy, 7, 0, Math.PI * 2);
          this.ctx.stroke();
        }
      }
    });

    // Draw Robot marker at center with heading arrow
    this.ctx.save();
    this.ctx.translate(cx, cy);
    this.ctx.rotate(-robotHeading + Math.PI); // Coordinate align
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.moveTo(0, -6);
    this.ctx.lineTo(4, 5);
    this.ctx.lineTo(0, 3);
    this.ctx.lineTo(-4, 5);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.restore();
  }
}
