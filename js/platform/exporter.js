(function (NS) {
  'use strict';

  function safeName(title) {
    var s = String(title || '我的画').replace(/[\\/:*?"<>|]/g, '_');
    return s.slice(0, 24);
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  function withPng(board, callback) {
    board.toBlob(function (blob) {
      if (!blob) { callback(null, null); return; }
      var nameEl = document.getElementById('work-name');
      var filename = safeName(nameEl ? nameEl.textContent : '') + '.png';
      var file = new File([blob], filename, { type: 'image/png' });
      callback(blob, file);
    });
  }

  function saveToFiles(board, status) {
    withPng(board, function (blob, file) {
      if (!blob) { if (status) { status('生成图片失败，请重试'); } return; }
      var canShare = navigator.share && navigator.canShare && navigator.canShare({ files: [file] });
      if (!canShare) {
        downloadBlob(blob, file.name);
        if (status) { status('这台设备不支持系统分享，已改为直接下载'); }
        return;
      }
      navigator.share({ files: [file], title: file.name })
        .then(function () { if (status) { status('已打开分享面板，选择「存储到文件」即可'); } })
        .catch(function (err) {
          if (err && err.name === 'AbortError') { return; }
          downloadBlob(blob, file.name);
          if (status) { status('分享没成功，已改为直接下载'); }
        });
    });
  }

  function downloadPng(board, status) {
    withPng(board, function (blob, file) {
      if (!blob) { if (status) { status('生成图片失败，请重试'); } return; }
      downloadBlob(blob, file.name);
      if (status) { status('图片已保存到下载位置'); }
    });
  }

  NS.Exporter = { saveToFiles: saveToFiles, downloadPng: downloadPng };
})(window.NuanDraw = window.NuanDraw || {});
