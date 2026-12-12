// Canvas particle layer above the stage: ink bursts, embers, heal motes,
// ward shards. Pure presentation; the engine never reads it back.

export class Particles {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.items = [];
    this.frozen = false;
  }

  burst(x, y, { count = 18, color = '#ffd97a', speed = 260, size = 4, gravity = 500, life = 0.7, shape = 'spark' } = {}) {
    if (this.frozen) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = speed * (0.3 + Math.random() * 0.9);
      this.items.push({
        x, y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - speed * 0.35,
        size: size * (0.5 + Math.random()),
        color,
        gravity,
        life: life * (0.6 + Math.random() * 0.7),
        age: 0,
        shape,
        spin: (Math.random() - 0.5) * 12,
        rot: Math.random() * Math.PI,
      });
    }
  }

  rise(x, y, { count = 14, color = '#7dffb0' } = {}) {
    if (this.frozen) return;
    for (let i = 0; i < count; i++) {
      this.items.push({
        x: x + (Math.random() - 0.5) * 90,
        y: y + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 30,
        vy: -70 - Math.random() * 90,
        size: 2.5 + Math.random() * 3.5,
        color,
        gravity: -60,
        life: 0.9 + Math.random() * 0.6,
        age: 0,
        shape: 'mote',
        spin: 0,
        rot: 0,
      });
    }
  }

  ring(x, y, color = '#3fd8c8') {
    if (this.frozen) return;
    this.items.push({
      x, y, vx: 0, vy: 0, size: 10, color, gravity: 0,
      life: 0.45, age: 0, shape: 'ring', spin: 0, rot: 0,
    });
  }

  update(dt) {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.items = this.items.filter((p) => p.age < p.life);
    for (const p of this.items) {
      p.age += dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      const t = 1 - p.age / p.life;
      ctx.save();
      ctx.globalAlpha = Math.max(0, t);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;
      if (p.shape === 'ring') {
        ctx.lineWidth = 3 * t + 1;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 30 + (1 - t) * 90, 14 + (1 - t) * 42, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === 'shard') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.size, -p.size / 3, p.size * 2, p.size / 1.5);
      } else {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (p.shape === 'mote' ? 1 : t + 0.3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
