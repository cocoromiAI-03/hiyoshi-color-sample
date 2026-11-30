/* ラグジュアリー配色の見本 v0.31.0 — 左下の小窓（配色パターンの切り替え＋ページ移動）と、スクロールの印（ヘッダーを透かすため）
   ?p=1〜4 でパターンを選ぶ（記憶 jLuxPat）。?shot=1 で小窓を出さない（縮小画像を撮るため）。サイトの部品ではない */
(function () {
  var me = document.currentScript;
  var page = (me && me.getAttribute('data-page')) || 'top';
  var h = document.documentElement;
  var PATS = [
    ['1', 'ショコラ × シャンパンゴールド', '#2B1F17', '#CFB78A'],
    ['2', 'ショコラ × 看板オレンジ', '#2E1F17', '#C8692C'],
    ['3', 'キャラメル × アンバー', '#6E4528', '#F0C27E'],
    ['4', 'カフェラテ × ローズゴールド', '#F3EAE2', '#A86A55']
  ];
  var PAGES = [['top', 'トップ'], ['gastro', '消化器内科・内視鏡'], ['general', '総合内科'], ['ent', '耳鼻咽喉科'],
    ['mental', '心療内科・精神科'], ['derm', '美容皮膚科'], ['checkups', '健康診断'], ['fever', '発熱外来']];
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* スクロールしたら html.lx-scrolled（ヘッダーの透けを強める）。本番のテーマの floating はパソコンの幅だけなので自前で付ける */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { h.classList.toggle('lx-scrolled', (window.scrollY || 0) > 60); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (/[?&]shot=1\b/.test(location.search)) return;
  var cur = (h.className.match(/\blx([1-4])\b/) || [])[1] || '1';
  var box = document.createElement('div');
  box.id = 'lxpanel';
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', '配色見本の切り替え');
  box.innerHTML =
    '<div class="lp-h"><div class="lp-t">配色見本 <span>Luxury</span><small>見本です。本番ではありません</small></div>' +
    '<button type="button" class="lp-x" aria-label="小さくする">×</button></div>' +
    '<div class="lp-body"><div class="lp-pats" role="group" aria-label="配色パターン">' +
    PATS.map(function (p) {
      return '<button type="button" data-p="' + p[0] + '" aria-pressed="' + (p[0] === cur) + '">' +
        '<span class="lp-sw" style="background:linear-gradient(135deg,' + p[2] + ' 0 55%,' + p[3] + ' 55%)"></span>' +
        '<b>' + p[0] + '</b>' + p[1] + '</button>';
    }).join('') + '</div>' +
    '<select aria-label="ページを選ぶ">' +
    PAGES.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === page ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') +
    '</select><div class="lp-f"><a href="../">説明と一覧へ</a><span>ほかのリンクは本番に移動します</span></div></div>';
  document.body.appendChild(box);
  box.querySelectorAll('.lp-pats button').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = b.getAttribute('data-p');
      set('jLuxPat', p);
      PATS.forEach(function (q) { h.classList.remove('lx' + q[0]); });
      h.classList.add('lx' + p);
      box.querySelectorAll('.lp-pats button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var u = new URL(location.href); u.searchParams.set('p', p); history.replaceState(null, '', u);
    });
  });
  box.querySelector('select').addEventListener('change', function (e) { location.href = '../' + e.target.value + '/?p=' + ((h.className.match(/\blx([1-4])\b/) || [])[1] || '1'); });
  if (get('jLuxMin') === '1') box.classList.add('min');
  box.querySelector('.lp-x').addEventListener('click', function (e) { e.stopPropagation(); box.classList.add('min'); set('jLuxMin', '1'); });
  box.addEventListener('click', function () { if (box.classList.contains('min')) { box.classList.remove('min'); set('jLuxMin', '0'); } });
})();
