(function (NS) {
  'use strict';

  function hash(n, salt) {
    var x = Math.sin((n + 1) * 12.9898 + salt * 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function trace(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length; i++) {
      var prev = pts[i - 1];
      var cur = pts[i];
      ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + cur.x) / 2, (prev.y + cur.y) / 2);
    }
    var last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
  }

  function dot(ctx, p, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function paint(ctx, stroke, w, h) {
    var raw = stroke.points;
    if (!raw || !raw.length) { return; }
    var size = Math.max(4, stroke.size * Math.min(w, h));
    var pts = raw.map(function (p) { return { x: p.x * w, y: p.y * h }; });
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke.color;

    if (pts.length === 1) {
      dot(ctx, pts[0], size / 2, stroke.color, stroke.tool === 'watercolor' ? 0.35 : 1);
      ctx.restore();
      return;
    }

    if (stroke.tool === 'marker') {
      ctx.lineWidth = size;
      trace(ctx, pts);
      ctx.stroke();
    } else if (stroke.tool === 'crayon') {
      ctx.globalAlpha = 0.42;
      for (var k = 0; k < 3; k++) {
        var off = (k - 1) * size * 0.16;
        ctx.lineWidth = size * (1 - k * 0.12);
        trace(ctx, pts.map(function (p, i) {
          return { x: p.x + off + (hash(i, k) - 0.5) * size * 0.22, y: p.y + (hash(i, k + 7) - 0.5) * size * 0.22 };
        }));
        ctx.stroke();
      }
      ctx.globalAlpha = 0.28;
      for (var j = 0; j < pts.length; j += 2) {
        dot(ctx, { x: pts[j].x + (hash(j, 3) - 0.5) * size * 1.4, y: pts[j].y + (hash(j, 9) - 0.5) * size * 1.4 }, size * 0.09, stroke.color, 0.35);
      }
    } else if (stroke.tool === 'watercolor') {
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = size * 1.7;
      trace(ctx, pts); ctx.stroke();
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = size * 1.25;
      trace(ctx, pts); ctx.stroke();
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = size * 0.8;
      trace(ctx, pts); ctx.stroke();
    } else if (stroke.tool === 'glitter') {
      ctx.lineWidth = size * 0.7;
      ctx.globalAlpha = 0.9;
      trace(ctx, pts); ctx.stroke();
      ctx.globalAlpha = 1;
      for (var g = 0; g < pts.length; g += 3) {
        var r = size * (0.08 + hash(g, 11) * 0.14);
        dot(ctx, { x: pts[g].x + (hash(g, 5) - 0.5) * size * 1.8, y: pts[g].y + (hash(g, 13) - 0.5) * size * 1.8 }, r, hash(g, 17) > 0.5 ? '#FFFFFF' : '#FAC775', 0.95);
      }
    }
    ctx.restore();
  }

  NS.Brushes = { paint: paint };
})(window.NuanDraw = window.NuanDraw || {});
