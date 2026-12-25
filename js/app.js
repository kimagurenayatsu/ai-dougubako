'use strict';
// 作者用。?count=off で開いた端末では、ほかのアプリも含めて数えない。?count=on で元に戻す
{
  const url = new URL(location.href), sw = url.searchParams.get('count');
  if (sw === 'off' || sw === 'on') {
    let text = sw === 'off' ? 'この端末では、アクセスを数えません。' : 'この端末でも、アクセスを数えます。';
    try { if (sw === 'off') localStorage.setItem('skipgc', 't'); else localStorage.removeItem('skipgc'); } catch (e) { text = 'この端末には、設定を残せませんでした。'; }
    const p = document.createElement('p'); p.className = 'sw'; p.setAttribute('role', 'status'); p.textContent = text;
    document.querySelector('main').prepend(p);
    url.searchParams.delete('count'); history.replaceState(null, '', url); // 人に送っても、相手の設定は変わらないようにする
  }
}
// アクセス計測（GoatCounter / Cookieなし）。送るのは、ページ名・来た元・Xなどの目印・どの道具を選んだか、だけ
function sendCount(params) {
  try {
    if (location.hostname !== 'kimagurenayatsu.github.io' || navigator.webdriver) return;
    let off = false; // 作者の端末は数えない
    try { off = localStorage.getItem('skipgc') === 't'; } catch (e) { /* 読めないときは、ふつうに数える */ }
    if (off) return;
    const u = new URL('https://kimagurenayatsu.goatcounter.com/count');
    for (const [k, v] of Object.entries(params)) if (v) u.searchParams.set(k, v);
    u.searchParams.set('rnd', Math.random().toString(36).slice(2));
    // ページを移る直前でも届くように keepalive を使う
    fetch(u, { mode: 'no-cors', keepalive: true, referrerPolicy: 'no-referrer', credentials: 'omit' }).catch(() => {});
  } catch (e) { /* 計測できなくても、そのまま使えるようにする */ }
}
{
  const now = new URLSearchParams(location.search), tags = new URLSearchParams();
  for (const k of ['ref', 'campaign']) if (now.get(k)) tags.set(k, now.get(k));
  let from = '';
  try { const r = new URL(document.referrer); if (r.origin !== location.origin) from = r.origin + r.pathname; } catch (e) { /* 来た元なし */ }
  sendCount({ p: '/ai-dougubako', t: 'きまぐれなやつのAI道具箱', r: from, q: tags.toString() ? '?' + tags : '' });
}
document.querySelectorAll('.tools a').forEach(a => a.addEventListener('click', () =>
  sendCount({ p: 'dougubako-' + a.dataset.id, t: 'AI道具箱：' + a.querySelector('b').textContent, e: 'true' })));

// 紹介。計測用の目印は付けない
const TEXT = 'AIの学習サイトや便利ツールが入ってる「AI道具箱」！\nhttps://kimagurenayatsu.github.io/ai-dougubako/\n#AI道具箱';
document.getElementById('share').addEventListener('click', async () => {
  if (navigator.share) { try { await navigator.share({ text: TEXT }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  let ok = false; try { await navigator.clipboard.writeText(TEXT); ok = true; } catch (e) { /* コピーできない環境 */ }
  document.getElementById('msg').textContent = ok ? '紹介文をコピーしました。SNSやメッセージに貼ってください。' : '共有できませんでした。';
});
