(function (NS) {
  'use strict';

  // 从底图算出"可涂区域"蒙版：白色且与画布四边不连通的封闭区 = 可涂。
  // 输出与画布同 CSS 尺寸的 canvas：可涂像素 alpha=255，其余 alpha=0。
  // 纯函数式扩展点，不改动画板核心的笔迹数据结构。

  function isWhite(data, i) {
    return data[i] > 236 && data[i + 1] > 236 && data[i + 2] > 236;
  }

  function build(img, cssW, cssH, fit) {
    if (!img || cssW < 2 || cssH < 2) { return null; }
    var c = document.createElement('canvas');
    c.width = Math.max(2, Math.round(cssW));
    c.height = Math.max(2, Math.round(cssH));
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, c.width, c.height);
    var iw = img.naturalWidth || img.width;
    var ih = img.naturalHeight || img.height;
    var scale = Math.min(c.width / iw, c.height / ih);
    var dw = iw * scale, dh = ih * scale;
    ctx.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);

    var w = c.width, h = c.height;
    var data = ctx.getImageData(0, 0, w, h);
    var px = data.data;
    var n = w * h;
    var outside = new Uint8Array(n);       // 1 = 连通到边缘的外部背景
    var queue = new Int32Array(n);
    var head = 0, tail = 0;

    function push(idx) {
      if (outside[idx]) { return; }
      outside[idx] = 1;
      queue[tail++] = idx;
    }

    // 种子：四条边上所有白色像素
    var x, idx;
    for (x = 0; x < w; x++) {
      idx = x;
      if (isWhite(px, idx * 4)) { push(idx); }
      idx = (h - 1) * w + x;
      if (isWhite(px, idx * 4)) { push(idx); }
    }
    for (var y = 0; y < h; y++) {
      idx = y * w;
      if (isWhite(px, idx * 4)) { push(idx); }
      idx = y * w + (w - 1);
      if (isWhite(px, idx * 4)) { push(idx); }
    }

    // BFS 四邻域扩散
    while (head < tail) {
      var cur = queue[head++];
      var cx = cur % w;
      var cy = (cur / w) | 0;
      var nb;
      if (cx > 0) { nb = cur - 1; if (!outside[nb] && isWhite(px, nb * 4)) { push(nb); } }
      if (cx < w - 1) { nb = cur + 1; if (!outside[nb] && isWhite(px, nb * 4)) { push(nb); } }
      if (cy > 0) { nb = cur - w; if (!outside[nb] && isWhite(px, nb * 4)) { push(nb); } }
      if (cy < h - 1) { nb = cur + w; if (!outside[nb] && isWhite(px, nb * 4)) { push(nb); } }
    }

    // 生成蒙版：白色且非外部 = 可涂
    var out = ctx.createImageData(w, h);
    var op = out.data;
    var paintable = 0;
    for (var p = 0; p < n; p++) {
      if (!outside[p] && isWhite(px, p * 4)) {
        op[p * 4 + 3] = 255;
        paintable++;
      }
    }
    ctx.putImageData(out, 0, 0);
    var ratio = paintable / n;
    return { canvas: c, ratio: ratio, ok: ratio > 0.02 };
  }

  NS.Mask = { build: build };
})(window.NuanDraw = window.NuanDraw || {});
