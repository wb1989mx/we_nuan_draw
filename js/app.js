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
    pendingMaterial: null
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

  function renderThemes() {
    var box = $('theme-tabs');
    box.innerHTML = '';
    NS.Catalog.themes.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'theme-tab' + (t.id === state.theme ? ' active' : '');
      b.textContent = t.title;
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
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mat' + (state.material && state.material.id === m.id ? ' active' : '');
      var img = document.createElement('img');
      img.src = m.outline;
      img.alt = '';
      var txt = document.createElement('span');
      txt.textContent = m.title;
      var small = document.createElement('small');
      small.textContent = ['带颜色提示', '黑白线稿', '自由创作'][m.difficulty - 1];
      txt.appendChild(small);
      b.appendChild(img);
      b.appendChild(txt);
      b.onclick = function () { requestMaterial(m.id); };
      box.appendChild(b);
    });
  }

  function requestMaterial(id) {
    if (state.material && state.material.id === id) { return; }
    if (state.board && state.board.strokes.length) {
      state.pendingMaterial = id;
      show('confirm-switch');
      return;
    }
    selectMaterial(id, true);
  }

  function selectMaterial(id, clearBoard) {
    var m = NS.Catalog.byId(id);
    if (!m) { return; }
    if (clearBoard && state.board) { state.board.clear(); }
    state.theme = m.theme;
    state.material = m;
    $('current-title').textContent = m.title;
    $('current-fact').textContent = m.fact;
    state.board.setBackground(m.outline);
    state.brush = m.brushes[0];
    state.color = m.palette[0];
    state.board.setTool(state.brush, state.color, state.size);
    renderThemes();
    renderMaterials();
    renderBrushes();
    renderPalette();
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

  function thumbnail() {
    try { return state.board.canvas.toDataURL('image/jpeg', 0.55); } catch (e) { return ''; }
  }

  function autoName() {
    var d = new Date();
    function two(n) { return n < 10 ? '0' + n : String(n); }
    var stamp = two(d.getMonth() + 1) + two(d.getDate()) + '-' + two(d.getHours()) + two(d.getMinutes());
    var title = state.material ? state.material.title : '我的画';
    return title + ' ' + stamp;
  }

  function saveAutosave() {
    if (!state.material) { return; }
    NS.Storage.save({
      id: 'autosave',
      materialId: state.material.id,
      title: autoName(),
      strokes: state.board.strokes,
      constrain: state.constrain,
      thumb: thumbnail(),
      createdAt: Date.now()
    }).catch(function () { /* 存储不可用时静默 */ });
  }

  function queueAutosave() {
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(saveAutosave, 1800);
  }

  function saveWork() {
    if (!state.material) { toast('先选一张图案吧'); return; }
    if (!state.board.strokes.length) { toast('画几笔再保存吧'); return; }
    var record = {
      id: 'work-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      materialId: state.material.id,
      title: autoName(),
      strokes: state.board.strokes,
      constrain: state.constrain,
      thumb: thumbnail(),
      createdAt: Date.now()
    };
    NS.Storage.save(record).then(function () {
      toast('已存好：' + record.title);
    }).catch(function () { toast('保存没成功，请再试一次'); });
  }

  function renderConstrain() {
    var b = $('btn-constrain');
    if (!b) { return; }
    b.classList.toggle('on', state.constrain);
    b.setAttribute('aria-pressed', state.constrain ? 'true' : 'false');
    b.textContent = state.constrain ? '✓ 只涂图案内' : '○ 自由涂色';
  }

  function restore(record) {
    if (record.materialId) { selectMaterial(record.materialId, false); }
    state.constrain = record.constrain !== false;
    state.board.setConstrain(state.constrain);
    renderConstrain();
    $('work-name').textContent = record.title || '我的画';
    state.board.loadStrokes(record.strokes);
    toast('画作已打开');
  }

  function openAlbum() {
    NS.Storage.getAll().then(function (rows) {
      var works = rows.filter(function (r) { return r.id !== 'autosave'; });
      var grid = $('album-grid');
      grid.innerHTML = '';
      if (!works.length) {
        var p = document.createElement('p');
        p.className = 'hint';
        p.textContent = '作品本还是空的。画好以后点「保存作品」就会收进来。';
        grid.appendChild(p);
        show('album');
        return;
      }
      works.forEach(function (r) {
        var item = document.createElement('div');
        item.className = 'album-item';
        var img = document.createElement('img');
        img.src = r.thumb || '';
        img.alt = r.title || '我的画';
        var label = document.createElement('p');
        label.textContent = r.title || '我的画';
        var open = document.createElement('button');
        open.type = 'button';
        open.className = 'act';
        open.textContent = '打开';
        open.onclick = function () { restore(r); hide('album'); };
        var del = document.createElement('button');
        del.type = 'button';
        del.className = 'act';
        del.textContent = '删除';
        del.onclick = function () {
          if (!window.confirm('删除这幅画？')) { return; }
          NS.Storage.remove(r.id).then(function () { openAlbum(); });
        };
        item.appendChild(img);
        item.appendChild(label);
        item.appendChild(open);
        item.appendChild(del);
        grid.appendChild(item);
      });
      show('album');
    }).catch(function () { toast('打不开作品本'); });
  }

  function init() {
    state.board = new NS.DrawingBoard($('board'), { onChange: queueAutosave });
    state.board.setConstrain(state.constrain);
    renderConstrain();

    renderThemes();
    selectMaterial('nailong', false);

    $('btn-undo').onclick = function () { if (!state.board.undo()) { toast('没有可以撤销的啦'); } };
    $('btn-redo').onclick = function () { if (!state.board.redo()) { toast('没有可以重做的啦'); } };
    $('btn-constrain').onclick = function () {
      state.constrain = !state.constrain;
      state.board.setConstrain(state.constrain);
      renderConstrain();
      toast(state.constrain ? '只能涂在图案里面啦' : '现在可以随便涂啦');
    };
    $('btn-clear').onclick = function () { show('confirm-clear'); };
    $('clear-yes').onclick = function () { state.board.clear(); hide('confirm-clear'); toast('画板擦干净啦'); };
    $('btn-save-work').onclick = saveWork;
    $('btn-files').onclick = function () { NS.Exporter.saveToFiles(state.board, toast); };
    $('btn-download').onclick = function () { NS.Exporter.downloadPng(state.board, toast); };
    $('btn-album').onclick = openAlbum;

    $('switch-yes').onclick = function () {
      var id = state.pendingMaterial;
      state.pendingMaterial = null;
      hide('confirm-switch');
      if (id) { selectMaterial(id, true); }
    };

    $('brush-size').oninput = function () {
      state.size = parseInt(this.value, 10) / 100;
      state.board.setTool(state.brush, state.color, state.size);
    };

    Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (b) {
      b.onclick = function () {
        var which = b.getAttribute('data-close');
        hide(which);
        if (which === 'confirm-switch') { state.pendingMaterial = null; }
        if (which === 'install-guide') { NS.Install.markDone(); }
      };
    });

    setTimeout(function () { state.board.resize(); }, 120);

    if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
      window.__DW = {
        state: state,
        board: function () { return state.board; },
        saveWork: saveWork,
        openAlbum: openAlbum,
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
