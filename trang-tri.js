/* Trang trí theo mùa (bà chốt 15/12/2026): tuyết rơi kèm icon.
   Noel: từ 1/12 tới hết 26/12 · Năm mới: 27/12 tới hết 6/1 · ngoài khoảng đó không hiện.
   Xem thử ngoài mùa: thêm ?trangtri=noel hoặc ?trangtri=namoi vào địa chỉ. */
(function () {
  var d = new Date(), th = d.getMonth() + 1, ng = d.getDate(), ep = (location.search.match(/trangtri=(\w+)/) || [])[1];
  var mua = ep || (th === 12 && ng <= 26 ? 'noel' : (th === 12 || (th === 1 && ng <= 6)) ? 'namoi' : '');
  if (mua !== 'noel' && mua !== 'namoi') return;
  var nam = th === 12 ? d.getFullYear() + 1 : d.getFullYear();
  var IC = mua === 'noel' ? [
    ['-17 -23 34 45', '<circle cy="6" r="15" fill="#fff"/><circle cy="2" r="9" fill="#f6c9a8"/><circle cx="-3" cy="1" r="1.3" fill="#333"/><circle cx="3" cy="1" r="1.3" fill="#333"/><circle cy="4" r="1.8" fill="#f08a8a"/><path d="M-11-4Q0-22 12-8L10-4H-11Z" fill="#e0453f"/><rect x="-12" y="-6" width="24" height="5" rx="2.5" fill="#fff"/><circle cx="12" cy="-10" r="3" fill="#fff"/>'],
    ['-4 -16 22 42', '<g fill="none" stroke-width="5" stroke-linecap="round"><path d="M0 22V-6a7 7 0 0 1 14 0" stroke="#fff"/><path d="M0 22V-6a7 7 0 0 1 14 0" stroke="#e0453f" stroke-dasharray="4 4"/></g>'],
    ['-8 -18 24 38', '<path d="M-6-14H6V4l8 6a5 5 0 0 1-5 9L-6 8Z" fill="#e8605a"/><rect x="-7" y="-17" width="14" height="6" rx="2" fill="#fff"/>'],
    ['-17 -22 34 42', '<polygon points="0,-16 13,4 -13,4" fill="#5aa88f"/><polygon points="0,-8 16,14 -16,14" fill="#4a9a80"/><rect x="-2.5" y="14" width="5" height="5" fill="#7a5a44"/><polygon points="0,-21 2,-17 6,-17 3,-14 4,-10 0,-12 -4,-10 -3,-14 -6,-17 -2,-17" fill="#f2c94c"/>'],
    ['-14 -19 28 32', '<rect x="-11" y="-6" width="22" height="18" rx="2" fill="#d9534f"/><rect x="-2" y="-6" width="4" height="18" fill="#fff"/><rect x="-13" y="-9" width="26" height="5" rx="1.5" fill="#c74440"/><path d="M0-9c-8-9-12 0 0 0c8-9 12 0 0 0" fill="none" stroke="#fff" stroke-width="2"/>'],
    ['-10 -10 20 20', '<path d="M0-8V8M-7-4 7 4M-7 4 7-4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>', 'bt'],
    ['-7 -7 14 14', '<path d="M0-6 1.8-1.8 6-1.5 2.7 1.3 3.7 5.6 0 3.3-3.7 5.6-2.7 1.3-6-1.5-1.8-1.8Z" fill="#f2c94c"/>']
  ] : [
    ['-12 -12 24 24', '<g stroke-width="2.4" stroke-linecap="round"><path d="M0-4V-11M0 4V11M-4 0H-11M4 0H11" stroke="#f2c94c"/><path d="M-3-3-8-8M3 3 8 8M-3 3-8 8M3-3 8-8" stroke="#e0453f"/></g><circle r="2" fill="#fff6c8"/>'],
    ['-12 -16 24 32', '<path d="M-7-14H7L5-2A5 5 0 0 1-5-2Z" fill="#f6d97a" stroke="#c9a23a"/><path d="M0 3V12M-5 13H5" stroke="#c9a23a" stroke-width="2" stroke-linecap="round"/><circle cx="-2" cy="-8" r="1" fill="#fff"/><circle cx="2" cy="-5" r="1" fill="#fff"/>'],
    ['-7 -7 14 14', '<path d="M0-6 1.8-1.8 6-1.5 2.7 1.3 3.7 5.6 0 3.3-3.7 5.6-2.7 1.3-6-1.5-1.8-1.8Z" fill="#f2c94c"/>'],
    ['-26 -11 52 22', '<text y="7" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="19" fill="#f2c94c" stroke="#b8860b" stroke-width=".6">' + nam + '</text>']
  ];
  var MAU = ['#e0453f', '#f2c94c', '#5aa88f', '#5b9bd5', '#c77dd6', '#f39a5b'];
  var st = document.createElement('style');
  st.textContent = '.xm-tuyet{position:fixed;inset:0;pointer-events:none;z-index:60;overflow:hidden}.xm-tuyet>*{position:absolute;top:-40px;animation:xmRoi linear infinite}' +
    '.xm-tuyet i{border-radius:50%;background:#fff;opacity:.8}.xm-tuyet b{width:6px;height:10px;border-radius:1px;opacity:.9}' +
    'html:not([data-mode="toi"]) .xm-tuyet i{background:#bcd8f0;box-shadow:0 0 0 1px rgba(110,150,195,.3)}html:not([data-mode="toi"]) .xm-tuyet .bt{filter:drop-shadow(0 0 1px #6e96c3) drop-shadow(0 0 1px #6e96c3)}' +
    '.xm-dan{position:absolute;top:-7px;right:4px;pointer-events:none;transform:rotate(14deg)}.xm-bung{position:fixed;z-index:61;pointer-events:none;margin:-11px 0 0 -11px}' +
    '@keyframes xmRoi{to{transform:translate(var(--dx),110vh) rotate(var(--r))}}@media (prefers-reduced-motion:reduce){.xm-tuyet{display:none}}';
  document.head.appendChild(st);
  function anh(c, w) { var e = document.createElement('img'); e.alt = ''; e.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + c[0] + '">' + c[1] + '</svg>'); if (c[2]) e.className = c[2]; e.style.width = (c[0].indexOf('-26') === 0 ? w * 1.7 : w) + 'px'; return e; }
  var hop = document.createElement('div'); hop.className = 'xm-tuyet'; hop.setAttribute('aria-hidden', 'true');
  for (var k = 0; k < 40; k++) {
    var e, icon = k % 3 === 0, z;
    if (icon) {
      e = anh(IC[(k / 3 | 0) % IC.length], 18 + Math.random() * 12);
    } else if (mua === 'namoi') { e = document.createElement('b'); e.style.background = MAU[k % MAU.length]; }
    else { e = document.createElement('i'); z = 3 + Math.random() * 5; e.style.width = e.style.height = z + 'px'; }
    var t = (icon ? 14 : 10) + Math.random() * 10;
    e.style.left = Math.random() * 100 + '%'; e.style.animationDuration = t + 's'; e.style.animationDelay = -Math.random() * t + 's';
    e.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px'); e.style.setProperty('--r', (icon && mua === 'noel' ? Math.random() * 360 - 180 : mua === 'namoi' ? Math.random() * 720 - 360 : 0) + 'deg');
    hop.appendChild(e);
  }
  /* icon dán ở góc mỗi tab; bấm tab thì bung icon ngẫu nhiên (bà chốt 15/12/2026) */
  function gan() {
    document.body.appendChild(hop);
    var nav = document.querySelector('nav.marks'); if (!nav) return;
    nav.querySelectorAll('a').forEach(function (a, i) { if (getComputedStyle(a).position === 'static') a.style.position = 'relative'; var e = anh(IC[i % IC.length], 20); e.classList.add('xm-dan'); a.appendChild(e); });
    nav.addEventListener('click', function (ev) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      for (var n = 0; n < 12; n++) {
        var e = anh(IC[Math.random() * IC.length | 0], 18 + Math.random() * 8), g = Math.random() * 6.283, r = 50 + Math.random() * 70;
        e.classList.add('xm-bung'); e.style.left = ev.clientX + 'px'; e.style.top = ev.clientY + 'px'; document.body.appendChild(e);
        var x = Math.cos(g) * r, y = Math.sin(g) * r;
        e.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 1 }, { transform: 'translate(' + x + 'px,' + y + 'px) scale(1) rotate(' + (Math.random() * 360 - 180) + 'deg)', opacity: 1, offset: .55 }, { transform: 'translate(' + x + 'px,' + (y + 60) + 'px) scale(.9)', opacity: 0 }], { duration: 1000, easing: 'ease-out' }).onfinish = (function (el) { return function () { el.remove(); }; })(e);
      }
    });
  }
  (document.body ? gan() : document.addEventListener('DOMContentLoaded', gan));
})();
