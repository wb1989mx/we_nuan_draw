(function (NS) {
  'use strict';

  // 绘画过程的笔刷粒子特效：独立覆盖层，只读笔迹落点，不参与 strokes 存储、
  // 不参与蒙版裁剪、不进入导出图片。画笔算法与数据结构保持零改动。

  var MAX_PARTICLES = 160;

  function Effects(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.items = [];
    this.raf = 0;
    this.w = 1;
    this.h = 1;
    this.last = { x: -1, y: -1 };
  }

  Effects.prototype.resize = function (w, h, dpr) {
    this.w = w;
    this.h = h;
    this.canvas.width = Math.max(1, Math.round(w * dpr));
    this.canvas.height = Math.max(1, Math.round(h * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  function makeParticle(x, y, color, tool) {
    var a = Math.random() * Math.PI * 2;
    var speed = 0.5 + Math.random() * 1.5;
    return {
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 0.4,
      life: 1,
      decay: 0.016 + Math.random() * 0.022,
      size: 1.6 + Math.random() * 3.2,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.24,
      color: color,
      tool: tool
    };
  }

  function star(ctx, r) {
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = (i * Math.PI) / 4;
      var d = i % 2 === 0 ? r : r * 0.38;
      var x = Math.cos(a) * d;
      var y = Math.sin(a) * d;
      if (i === 0) { ctx.moveTo(x, y); } else { ctx.lineTo(x, y); }
    }
    ctx.closePath();
    ctx.fill();
  }

  Effects.prototype.emit = function (nx, ny, color, tool) {
    // 同一个位置不重复发射，避免快速滑动时粒子堆积卡顿
    if (Math.abs(nx - this.last.x) < 0.012 && Math.abs(ny - this.last.y) < 0.012) { return; }
    this.last.x = nx;
    this.last.y = ny;
    var x = nx * this.w;
    var y = ny * this.h;
    var count = tool === 'glitter' ? 5 : tool === 'crayon' ? 3 : 2;
    for (var i = 0; i < count && this.items.length < MAX_PARTICLES; i++) {
      this.items.push(makeParticle(x, y, color, tool));
    }
    if (!this.raf) { this._loop(); }
  };

  Effects.prototype._loop = function () {
    var self = this;
    this.raf = requestAnimationFrame(function () { self._loop(); });
    var ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    for (var i = this.items.length - 1; i >= 0; i--) {
      var p = this.items[i];
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= p.decay;
      if (p.tool === 'crayon' || p.tool === 'glitter') { p.vy += 0.035; }
      if (p.life <= 0) { this.items.splice(i, 1); continue; }

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life)) * (p.tool === 'watercolor' ? 0.32 : 0.85);
      ctx.translate(p.x, p.y);

      if (p.tool === 'crayon') {
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      } else if (p.tool === 'marker') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.tool === 'watercolor') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (2.3 - p.life), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = Math.random() > 0.5 ? '#FFFFFF' : '#FAC775';
        ctx.rotate(p.rot);
        star(ctx, p.size * 1.5);
      }
      ctx.restore();
    }

    if (!this.items.length) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      ctx.clearRect(0, 0, this.w, this.h);
    }
  };

  Effects.prototype.clear = function () {
    this.items.length = 0;
    this.last.x = -1;
    this.last.y = -1;
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; }
    this.ctx.clearRect(0, 0, this.w, this.h);
  };

  NS.Effects = {
    create: function (canvas) { return canvas ? new Effects(canvas) : null; }
  };
})(window.NuanDraw = window.NuanDraw || {});
