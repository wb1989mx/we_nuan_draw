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
    this.tool = 'crayon';
    this.color = '#D85A30';
    this.size = 0.035;
    this.cssW = 1;
    this.cssH = 1;
    this._raf = 0;
    this.onChange = (opts && opts.onChange) || null;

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
    this.render();
  };

  DrawingBoard.prototype.setTool = function (tool, color, size) {
    this.tool = tool;
    if (color) { this.color = color; }
    if (size) { this.size = size; }
  };

  DrawingBoard.prototype.setBackground = function (url) {
    var self = this;
    if (!url) { this.bg = null; this.render(); return; }
    var img = new Image();
    img.onload = function () { self.bg = img; self.render(); };
    img.onerror = function () { self.bg = null; self.render(); };
    img.src = url;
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
    var i;
    for (i = 0; i < this.strokes.length; i++) {
      NS.Brushes.paint(ctx, this.strokes[i], w, h);
    }
    if (this.current) { NS.Brushes.paint(ctx, this.current, w, h); }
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
