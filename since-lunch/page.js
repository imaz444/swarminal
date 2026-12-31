const v = document.getElementById('v'), play = document.getElementById('play'), share = document.getElementById('share'), line = document.getElementById('line'), parts = [...document.querySelectorAll('[data-t]')];
const start = t => { if (t != null) v.currentTime = t; v.controls = true; play.hidden = true; v.play(); };
play.hidden = false; play.onclick = () => { start(); v.focus(); };
for (const b of parts) b.onclick = () => { start(+b.dataset.t); v.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
v.ontimeupdate = () => { let now; for (const b of parts) if (v.currentTime >= +b.dataset.t - .05) now = b; for (const b of parts) b.classList.toggle('now', b === now && !v.ended); };
v.onended = () => { v.controls = false; play.querySelector('span').textContent = 'Once more'; play.hidden = false; };
// The spoken words stand under the film, so that they don't cover the app; the player's own CC button still works.
const track = v.textTracks[0]; track.mode = 'hidden';
track.oncuechange = () => { line.textContent = track.activeCues?.[0]?.text || ''; };
const url = location.href.split('#')[0], phone = navigator.share && matchMedia('(pointer:coarse)').matches;
if (phone) share.textContent = 'Send this film to someone';
share.onclick = async () => {
  try { if (phone) return await navigator.share({ title: document.title, url }); await navigator.clipboard.writeText(url); share.textContent = 'Link copied'; }
  catch (e) { if (e.name !== 'AbortError') share.textContent = url; }
};
fetch('https://api.github.com/repos/imaz444/swarminal/releases/latest').then(r => r.ok ? r.json() : Promise.reject()).then(r => {
  const f = r.assets.find(x => /setup.*\.exe$/i.test(x.name)); if (f) document.querySelector('[data-file=setup]').href = f.browser_download_url;
}).catch(() => {});
