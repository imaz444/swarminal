const v = document.getElementById('v'), play = document.getElementById('play'), share = document.getElementById('share');
play.hidden = false;
play.onclick = () => { v.controls = true; play.hidden = true; v.play(); v.focus(); };
v.onended = () => { v.controls = false; v.currentTime = 0; play.querySelector('span').textContent = 'Once more'; play.hidden = false; };
const url = location.href.split('#')[0];
if (navigator.share && matchMedia('(pointer:coarse)').matches) share.textContent = 'Send this film to someone';
share.onclick = async () => {
  try {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ title: document.title, url });
    await navigator.clipboard.writeText(url); share.textContent = 'Link copied';
  } catch (e) { if (e.name !== 'AbortError') share.textContent = url; }
};
fetch('https://api.github.com/repos/imaz444/swarminal/releases/latest').then(r => r.ok ? r.json() : Promise.reject()).then(r => {
  const f = r.assets.find(x => /setup.*\.exe$/i.test(x.name)); if (f) document.querySelector('[data-file=setup]').href = f.browser_download_url;
}).catch(() => {});
