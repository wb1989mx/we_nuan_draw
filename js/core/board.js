(function (NS) {
  'use strict';

  function DrawingBoard(canvas, opts) {
    var self = this;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.strokes = [];
    this.redoStack = [];
    this.current = null;
    this.pointerId = null;
    this.bg = null;
    this.mask = null;
    this.constrain = true;
    this.ink = document.createElement('canvas');
    this.inkCtx = this.ink.getContext('2d');
    this.tool = 'crayon';
    this.color = '#D85A30';
    this.size = 0.035;
    this.cssW = 1;
    this.cssH = 1;
    this._raf = 0;
    this.onChange = (opts && opts.onChange) || null;
    this.fx = NS.Effects.create(opts && opts.fx);

    canvas.addEventListener('pointerdown', function (e) { self._down(e); });
    canvas.addEventListener('pointermove', function (e) { self._move(e); });
    canvas.addEventListener('pointerup', function (e) { self._up(e); });
    canvas.addEventListener('pointercancel', function (e) { self._up(e); });
    window.addEventListener('resize', function () { self.resize(); });

    this.canvas.style.touchAction = 'none';
    this.resize();
  }

  DrawingBoard.prototype.norm = function (e) {
    var r = this.canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))
    };
  };

  DrawingBoard.prototype.resize = function () {
    var r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) { return; }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.cssW = r.width;
    this.cssH = r.height;
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.fx) { this.fx.resize(r.width, r.height, dpr); }
    this.ink.width = this.canvas.width;
    this.ink.height = this.canvas.height;
    this.inkCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // 蒙版按 CSS 尺寸生成；布局变化后必须重建，否则裁剪会错位漏色
    if (this.bg && (!this.mask || this.mask.width !== Math.round(this.cssW) || this.mask.height !== Math.round(this.cssH))) {
      try {
        var m = NS.Mask.build(this.bg, this.cssW, this.cssH);
        this.mask = m && m.ok ? m.canvas : null;
      } catch (err) { this.mask = null; }
    }
    this.render();
  };

  DrawingBoard.prototype.setTool = function (tool, color, size) {
    this.tool = tool;
    if (color) { this.color = color; }
    if (size) { this.size = size; }
  };

  DrawingBoard.prototype.setBackground = function (url) {
    var self = this;
    this.mask = null;
    if (!url) { this.bg = null; this.render(); return; }
    var img = new Image();
    img.onload = function () {
      self.bg = img;
      // 蒙版从底图算一次并缓存；异步失败时退化为自由涂色，不影响作画
      try {
        var m = NS.Mask.build(img, self.cssW, self.cssH);
        self.mask = m && m.ok ? m.canvas : null;
      } catch (err) { self.mask = null; }
      self.render();
    };
    img.onerror = function () { self.bg = null; self.mask = null; self.render(); };
    img.src = url;
  };

  DrawingBoard.prototype.setConstrain = function (on) {
    this.constrain = !!on;
    this.render();
  };

  DrawingBoard.prototype._down = function (e) {
    if (this.pointerId !== null) { return; }
    e.preventDefault();
    this.pointerId = e.pointerId;
    try { this.canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    this.current = {
      tool: this.tool, color: this.color, size: this.size,
      points: [this.norm(e)]
    };
    this.redoStack.length = 0;
    if (this.fx) { this.fx.emit(this.current.points[0].x, this.current.points[0].y, this.color, this.tool); }
    this.render();
  };

  DrawingBoard.prototype._move = function (e) {
    if (this.pointerId !== e.pointerId || !this.current) { return; }
    e.preventDefault();
    var events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    var self = this;
    events.forEach(function (ev) {
      var p = self.norm(ev);
      var last = self.current.points[self.current.points.length - 1];
      if (Math.abs(p.x - last.x) < 0.001 && Math.abs(p.y - last.y) < 0.001) { return; }
      self.current.points.push(p);
      if (self.fx) { self.fx.emit(p.x, p.y, self.current.color, self.current.tool); }
    });
    this.schedule();
  };

  DrawingBoard.prototype._up = function (e) {
    if (this.pointerId !== e.pointerId || !this.current) { return; }
    e.preventDefault();
    this.strokes.push(this.current);
    this.current = null;
    this.pointerId = null;
    this.render();
    this._notify();
  };

  DrawingBoard.prototype.schedule = function () {
    var self = this;
    if (this._raf) { return; }
    this._raf = requestAnimationFrame(function () { self._raf = 0; self.render(); });
  };

  DrawingBoard.prototype.render = function () {
    var ctx = this.ctx;
    var w = this.cssW;
    var h = this.cssH;
    ctx.fillStyle = '#FFFDF8';
    ctx.fillRect(0, 0, w, h);
    if (this.bg) {
      var bw = this.bg.naturalWidth || 400;
      var bh = this.bg.naturalHeight || 300;
      var scale = Math.min(w / bw, h / bh);
      var dw = bw * scale;
      var dh = bh * scale;
      ctx.drawImage(this.bg, (w - dw) / 2, (h - dh) / 2, dw, dh);
    }
    var clipped = this.constrain && this.mask;
    var ictx = this.inkCtx;
    if (clipped) {
      ictx.clearRect(0, 0, w, h);
    } else {
      ctx.save();
    }

    var i;
    for (i = 0; i < this.strokes.length; i++) {
      NS.Brushes.paint(clipped ? ictx : ctx, this.strokes[i], w, h);
    }
    if (this.current) { NS.Brushes.paint(clipped ? ictx : ctx, this.current, w, h); }

    if (clipped) {
      // destination-in：只保留落在可涂封闭区内的笔迹像素
      ictx.save();
      ictx.setTransform(1, 0, 0, 1, 0, 0);
      ictx.globalCompositeOperation = 'destination-in';
      var mw = this.mask.width, mh = this.mask.height;
      var scale = Math.min(this.ink.width / mw, this.ink.height / mh);
      var dw = mw * scale, dh = mh * scale;
      ictx.drawImage(this.mask, (this.ink.width - dw) / 2, (this.ink.height - dh) / 2, dw, dh);
      ictx.restore();
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(this.ink, 0, 0);
      ctx.restore();
    } else {
      ctx.restore();
    }
  };

  DrawingBoard.prototype.undo = function () {
    if (!this.strokes.length) { return false; }
    this.redoStack.push(this.strokes.pop());
    this.render();
    this._notify();
    return true;
  };

  DrawingBoard.prototype.redo = function () {
    if (!this.redoStack.length) { return false; }
    this.strokes.push(this.redoStack.pop());
    this.render();
    this._notify();
    return true;
  };

  DrawingBoard.prototype.clear = function () {
    if (this.fx) { this.fx.clear(); }
    if (!this.strokes.length) { return false; }
    this.strokes.length = 0;
    this.redoStack.length = 0;
    this.render();
    this._notify();
    return true;
  };

  DrawingBoard.prototype.loadStrokes = function (strokes) {
    this.strokes = Array.isArray(strokes) ? strokes.slice() : [];
    this.redoStack.length = 0;
    this.render();
  };

  DrawingBoard.prototype.toBlob = function (callback) {
    var off = document.createElement('canvas');
    off.width = this.canvas.width;
    off.height = this.canvas.height;
    off.getContext('2d').drawImage(this.canvas, 0, 0);
    off.toBlob(callback, 'image/png');
  };

  DrawingBoard.prototype._notify = function () {
    if (this.onChange) { this.onChange(this); }
  };

  NS.DrawingBoard = DrawingBoard;
})(window.NuanDraw = window.NuanDraw || {});
