{
  // Six small terminals around one prompt. A press sends one command to all of them; one then has a question.
  const box = document.getElementById('swarm'), say = document.getElementById('say'), canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d');
  const W = 620, H = 470, R = 88, FLAT = .62, INK = '#14161b';
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  // state: 0 idle, 1 working, 2 done, 3 has a question
  const cells = [[0, 0], [1, 0], [.5, 1], [-.5, 1], [-1, 0], [-.5, -1], [.5, -1]].map(([x, y], i) => ({ i, x: 310 + x * R * 2.02, y: 226 + y * R * 1.76 * FLAT, state: 0, up: 0, to: 0, at: 0, lines: 0 }));
  const color = ['#5d6472', '#ffb950', '#58d68d', '#ff6b57'];
  let clock = 0, sent = -9, step = 0, plan = [];

  const hex = (x, y, r) => { ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a) * FLAT); } ctx.closePath(); };
  const cell = (c) => {
    const deep = 26 + c.up * 26, y = c.y - c.up * 26;
    ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(90,50,0,.2)'; hex(c.x, c.y + 40, R + 3); ctx.fill();
    // The side: the top's outline drawn downwards, darker on the right.
    for (let d = deep; d > 0; d -= 1) { hex(c.x, y + d, R - 3); ctx.fillStyle = '#090a0d'; ctx.fill(); }
    hex(c.x, y, R - 3); ctx.fillStyle = INK; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = c.state === 1 || !c.i ? '#fff' : color[c.state]; ctx.stroke();
    ctx.save(); ctx.translate(c.x, y); ctx.scale(1, .78); ctx.lineCap = 'round';
    if (!c.i) {
      ctx.strokeStyle = '#ffb950'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-34, -22); ctx.lineTo(-10, 0); ctx.lineTo(-34, 22); ctx.stroke();
      if (still.matches || clock % 1.1 < .65) { ctx.beginPath(); ctx.moveTo(6, 22); ctx.lineTo(36, 22); ctx.stroke(); }
    } else if (c.state === 3) {
      ctx.fillStyle = color[3]; ctx.font = '700 54px "Segoe UI",system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 2);
    } else if (c.state === 2) {
      ctx.strokeStyle = color[2]; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-7, 19); ctx.lineTo(28, -19); ctx.stroke();
    } else {
      // Lines of output; while it works they keep running upwards.
      const long = [46, 30, 58, 38, 52, 26], run = c.state === 1 ? (clock * 2.4 + c.i * .7) : 0;
      ctx.beginPath(); ctx.rect(-50, -32, 100, 64); ctx.clip(); ctx.lineWidth = 6;
      for (let k = -1; k < 5; k++) { const n = k + Math.floor(run), yy = -26 + (k - run % 1) * 18 + 10; ctx.strokeStyle = c.state ? (n % 3 ? '#8d95a5' : '#ffb950') : '#3d434f'; ctx.beginPath(); ctx.moveTo(-42, yy); ctx.lineTo(-42 + long[((n + c.i) % 6 + 6) % 6] * 1.3, yy); ctx.stroke(); }
    }
    ctx.restore();
  };
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    for (const c of [...cells].sort((a, b) => a.y - b.y)) cell(c);
    // The command, on its way from the prompt to every terminal.
    const t = (clock - sent) / .55;
    if (t > 0 && t < 1) for (const c of cells.slice(1)) { const e = t * t * (3 - 2 * t), x = cells[0].x + (c.x - cells[0].x) * e, y = cells[0].y + (c.y - cells[0].y) * e - Math.sin(t * Math.PI) * 70 - 20; ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); ctx.stroke(); }
  };
  const words = ['Press to send one command to all of them', 'All six are at work', 'Five are done, one has a question. Press to answer it', 'All done. Press to start again'];
  const set = (n) => { say.textContent = words[n]; step = n; canvas.setAttribute('aria-label', ['Six small terminals around one prompt, idle', 'Six terminals working', 'Five terminals are done, one has a question', 'Six terminals are done'][n]); };
  const later = (s, f) => plan.push({ at: clock + s, f });
  const change = (c, state) => { c.state = state; c.to = state === 3 ? 1 : 0; if (state) c.up = Math.max(c.up, .35); };
  const go = () => {
    const ask = cells[2], team = cells.slice(1); plan = [];
    if (still.matches) { const n = [2, 2, 3, 0][step]; team.forEach((c) => { c.state = [0, 1, c === ask ? 3 : 2, 2][n]; c.up = c.to = c.state === 3 ? 1 : 0; }); set(n); draw(); return; }
    if (step === 2) { set(1); say.textContent = 'Answered, it carries on'; change(ask, 1); later(1.5, () => { change(ask, 2); set(3); }); return; }
    team.forEach((c) => { c.state = 0; c.to = 0; }); set(1); sent = clock;
    later(.55, () => team.forEach((c) => change(c, 1)));
    team.filter((c) => c !== ask).forEach((c, k) => later(2.3 + [.3, 0, .9, .5, 1.2][k], () => change(c, 2)));
    later(3.8, () => { change(ask, 3); set(2); });
  };
  let last = 0, id = 0, shown = true, pressed = false;
  const frame = (time) => {
    id = requestAnimationFrame(frame); const gone = Math.min(time - last, 200) / 1000; last = time; clock += gone;
    const due = plan.filter((p) => p.at <= clock); plan = plan.filter((p) => p.at > clock); due.forEach((p) => p.f());
    for (const c of cells) c.up += (c.to - c.up) * Math.min(1, gone * 7);
    draw();
  };
  const run = () => { cancelAnimationFrame(id); id = 0; if (shown && !still.matches) { last = performance.now(); id = requestAnimationFrame(frame); } };
  box.onclick = () => { pressed = true; say.setAttribute('aria-live', 'polite'); go(); };
  // It shows by itself once what a press does.
  if (!still.matches) later(1, () => { if (!pressed) go(); });
  new ResizeObserver(() => { const k = Math.min(3, (canvas.clientWidth || W) / W * devicePixelRatio); canvas.width = W * k; canvas.height = H * k; ctx.setTransform(k, 0, 0, k, 0, 0); draw(); }).observe(canvas);
  new IntersectionObserver(([e]) => { shown = e.isIntersecting; run(); }).observe(box);
  still.onchange = () => { draw(); run(); };
}
