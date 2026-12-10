(function (NS) {
  'use strict';

  var state = {
    theme: 'cartoon',
    material: null,
    brush: 'crayon',
    color: '#D85A30',
    size: 0.035,
    board: null,
    constrain: true,
    saveTimer: null,
    toastTimer: null,
    works: {}
  };

  function $(id) { return document.getElementById(id); }

  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  function show(id) { $(id).classList.remove('hidden'); }
  function hide(id) { $(id).classList.add('hidden'); }

  // 一张图案只要留下笔迹就算画过，永久点亮；清空后熄灭
  function isDone(id) {
    var r = state.works[id];
    return !!(r && Array.isArray(r.strokes) && r.strokes.length > 0);
  }

  function loadWorks() {
    return NS.Storage.getAll().then(function (rows) {
      state.works = {};
      rows.forEach(function (r) {
        // 只认新格式：主键就是素材 id。旧版本作品本数据不再混入
        if (r && r.id && r.id === r.materialId && NS.Catalog.byId(r.id)) {
          state.works[r.id] = r;
        }
      });
    }).catch(function () { state.works = {}; });
  }

  function thumbnail() {
    try { return state.board.canvas.toDataURL('image/jpeg', 0.55); } catch (e) { return ''; }
  }

  function saveCurrent() {
    if (!state.material || !state.board) { return; }
    var id = state.material.id;
    var strokes = state.board.strokes;

    if (!strokes.length) {
      if (state.works[id]) {
        NS.Storage.remove(id).catch(function () { /* 存储不可用时静默 */ });
        delete state.works[id];
        refreshProgressUI();
      }
      return;
    }

    var record = {
      id: id,
      materialId: id,
      title: state.material.title,
      strokes: strokes,
      constrain: state.constrain,
      thumb: thumbnail(),
      done: true,
      updatedAt: Date.now()
    };
    // 先同步更新内存，保证立刻切回来时能读到刚画的笔迹
    state.works[id] = record;
    NS.Storage.save(record).then(function () {
      refreshProgressUI();
    }).catch(function () {
      if (state.works[id] === record) { delete state.works[id]; }
    });
  }

  function queueAutosave() {
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(saveCurrent, 500);
  }

  // 切换/离开前立刻落盘，避免待保存的笔迹被写到下一张图案上
  function flushSave() {
    if (state.saveTimer) {
      clearTimeout(state.saveTimer);
      state.saveTimer = null;
      saveCurrent();
    }
  }

  function renderedDoneCount(list) {
    var n = 0;
    list.forEach(function (m) { if (isDone(m.id)) { n++; } });
    return n;
  }

  function refreshProgressUI() {
    renderProgress();
    renderThemes();
    renderMaterials();
    renderDoneBadge();
  }

  function renderProgress() {
    var el = $('progress-badge');
    if (!el) { return; }
    var all = NS.Catalog.materials;
    el.textContent = '已点亮 ' + renderedDoneCount(all) + '/' + all.length;
  }

  function renderDoneBadge() {
    var el = $('done-badge');
    if (!el || !state.material) { return; }
    var done = isDone(state.material.id);
    el.textContent = done ? '★ 已点亮' : '还没画';
    el.className = 'done-badge' + (done ? ' on' : '');
  }

  function renderThemes() {
    var box = $('theme-tabs');
    box.innerHTML = '';
    NS.Catalog.themes.forEach(function (t) {
      var list = NS.Catalog.byTheme(t.id);
      var done = renderedDoneCount(list);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'theme-tab' + (t.id === state.theme ? ' active' : '');
      b.textContent = t.title + (done ? ' · ' + done + '/' + list.length : '');
      b.onclick = function () { state.theme = t.id; renderThemes(); renderMaterials(); };
      box.appendChild(b);
    });
  }

  function renderMaterials() {
    var theme = null;
    NS.Catalog.themes.forEach(function (t) { if (t.id === state.theme) { theme = t; } });
    $('theme-title').textContent = theme ? theme.title : '';
    $('theme-hint').textContent = theme ? theme.hint : '';
    var box = $('material-grid');
    box.innerHTML = '';
    NS.Catalog.byTheme(state.theme).forEach(function (m) {
      var rec = state.works[m.id];
      var done = isDone(m.id);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mat' + (state.material && state.material.id === m.id ? ' active' : '') + (done ? ' done' : '');
      var img = document.createElement('img');
      img.src = done && rec && rec.thumb ? rec.thumb : m.outline;
      img.alt = '';
      var txt = document.createElement('span');
      txt.textContent = m.title;
      var small = document.createElement('small');
      small.textContent = done ? '已点亮 · 点开继续画' : ['带颜色提示', '黑白线稿', '自由创作'][m.difficulty - 1];
      txt.appendChild(small);
      b.appendChild(img);
      b.appendChild(txt);
      if (done) {
        var mark = document.createElement('span');
        mark.className = 'done-mark';
        mark.textContent = '✓';
        b.appendChild(mark);
      }
      b.onclick = function () { selectMaterial(m.id); };
      box.appendChild(b);
    });
  }

  function selectMaterial(id) {
    flushSave();
    var m = NS.Catalog.byId(id);
    if (!m) { return; }
    var rec = state.works[id];
    state.theme = m.theme;
    state.material = m;
    $('current-title').textContent = m.title;
    $('current-fact').textContent = m.fact;

    // 每张图案各自保存，切回来就接着画，不用先保存也不用确认
    state.board.loadStrokes(rec && Array.isArray(rec.strokes) ? rec.strokes : []);
    state.constrain = !rec || rec.constrain !== false;
    state.board.setConstrain(state.constrain);
    state.board.setBackground(m.outline);
    state.brush = m.brushes[0];
    state.color = m.palette[0];
    state.board.setTool(state.brush, state.color, state.size);

    renderThemes();
    renderMaterials();
    renderBrushes();
    renderPalette();
    renderConstrain();
    renderDoneBadge();
  }

  function clearBoard() {
    state.board.clear();
    var id = state.material && state.material.id;
    if (id && state.works[id]) {
      NS.Storage.remove(id).catch(function () { /* 存储不可用时静默 */ });
      delete state.works[id];
    }
    refreshProgressUI();
    toast('擦干净啦，这张可以重新画');
  }

  function renderConstrain() {
    var b = $('btn-constrain');
    if (!b) { return; }
    b.classList.toggle('on', state.constrain);
    b.setAttribute('aria-pressed', state.constrain ? 'true' : 'false');
    b.textContent = state.constrain ? '✓ 只涂图案内' : '○ 自由涂色';
  }

  function renderBrushes() {
    var box = $('brush-list');
    box.innerHTML = '';
    if (!state.material) { return; }
    NS.Catalog.brushes.forEach(function (b) {
      if (state.material.brushes.indexOf(b.id) < 0) { return; }
      var el = document.createElement('button');
      el.type = 'button';
      el.className = 'brush-btn' + (b.id === state.brush ? ' active' : '');
      el.textContent = b.title;
      var small = document.createElement('small');
      small.textContent = b.hint;
      el.appendChild(small);
      el.onclick = function () {
        state.brush = b.id;
        state.board.setTool(state.brush, state.color, state.size);
        renderBrushes();
      };
      box.appendChild(el);
    });
  }

  function renderPalette() {
    var box = $('palette');
    box.innerHTML = '';
    if (!state.material) { return; }
    state.material.palette.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch' + (c === state.color ? ' active' : '');
      b.style.background = c;
      b.setAttribute('aria-label', '颜色 ' + c);
      b.onclick = function () {
        state.color = c;
        state.board.setTool(state.brush, state.color, state.size);
        renderPalette();
      };
      box.appendChild(b);
    });
  }

  function init() {
    state.board = new NS.DrawingBoard($('board'), { onChange: queueAutosave });
    renderConstrain();

    loadWorks().then(function () {
      renderProgress();
      selectMaterial('nailong');
    });

    $('btn-undo').onclick = function () { if (!state.board.undo()) { toast('没有可以撤销的啦'); } };
    $('btn-redo').onclick = function () { if (!state.board.redo()) { toast('没有可以重做的啦'); } };
    $('btn-constrain').onclick = function () {
      state.constrain = !state.constrain;
      state.board.setConstrain(state.constrain);
      renderConstrain();
      toast(state.constrain ? '只能涂在图案里面啦' : '现在可以随便涂啦');
    };
    $('btn-clear').onclick = function () { show('confirm-clear'); };
    $('clear-yes').onclick = function () { hide('confirm-clear'); clearBoard(); };
    $('btn-files').onclick = function () { NS.Exporter.saveToFiles(state.board, toast); };
    $('btn-download').onclick = function () { NS.Exporter.downloadPng(state.board, toast); };

    $('brush-size').oninput = function () {
      state.size = parseInt(this.value, 10) / 100;
      state.board.setTool(state.brush, state.color, state.size);
    };

    Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (b) {
      b.onclick = function () {
        hide(b.getAttribute('data-close'));
        if (b.getAttribute('data-close') === 'install-guide') { NS.Install.markDone(); }
      };
    });

    setTimeout(function () { state.board.resize(); }, 120);
    window.addEventListener('pagehide', flushSave);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { flushSave(); } });

    if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
      window.__DW = {
        state: state,
        board: function () { return state.board; },
        isDone: isDone,
        works: function () { return state.works; },
        clearBoard: clearBoard,
        saveNow: saveCurrent,
        setConstrain: function (v) { state.constrain = !!v; state.board.setConstrain(state.constrain); renderConstrain(); }
      };
    }

    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () { /* 本地预览可忽略 */ });
      });
    }

    if (NS.Install.shouldGuide()) {
      setTimeout(function () { show('install-guide'); }, 1500);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window.NuanDraw = window.NuanDraw || {});
