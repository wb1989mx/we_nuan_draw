(function (NS) {
  'use strict';

  var FLAG = 'nuannuan_install_guide_done';

  function isIOS() {
    var ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) { return true; }
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  }

  function isStandalone() {
    var m = window.matchMedia;
    return (m && m('(display-mode: standalone)').matches) || navigator.standalone === true;
  }

  function shouldGuide() {
    try { if (localStorage.getItem(FLAG)) { return false; } } catch (e) { /* ignore */ }
    return isIOS() && !isStandalone();
  }

  function markDone() {
    try { localStorage.setItem(FLAG, '1'); } catch (e) { /* ignore */ }
  }

  NS.Install = { isIOS: isIOS, isStandalone: isStandalone, shouldGuide: shouldGuide, markDone: markDone };
})(window.NuanDraw = window.NuanDraw || {});
