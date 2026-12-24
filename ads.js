// Adverts. The Adsterra codes live in banner.html (320x50) and banner-big.html (300x250).
// Turn a size on here once its code is in that file. Nothing is shown, and no space is left, while it is false.
const ADS = { small: false, big: false };
// One small advert on the title screen, the pause screen and the case file, and one bigger one after a chapter.
// Never during play, on the way to a retry, or in return for a reward.
let adAt = -1e9;
function advert(id, big) {
  const e = document.getElementById(id); if (!e || !(big ? ADS.big : ADS.small)) return; if (!big && !e.hidden && performance.now() - adAt < 60000) return; if (!big) adAt = performance.now();
  const f = document.createElement('iframe'), s = document.createElement('small'); f.width = big ? 300 : 320; f.height = big ? 250 : 50; f.title = 'Advert'; f.setAttribute('scrolling', 'no'); f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox'); f.src = big ? 'banner-big.html' : 'banner.html'; s.textContent = 'Advert'; e.replaceChildren(s, f); e.hidden = false; if (big) e.parentElement.classList.add('hasbig');
}
addEventListener('message', m => { if (m.data === 'noad') for (const e of document.querySelectorAll('.ad')) { const f = e.querySelector('iframe'); if (f && f.contentWindow === m.source) { e.hidden = true; e.replaceChildren(); e.parentElement.classList.remove('hasbig'); } } });
