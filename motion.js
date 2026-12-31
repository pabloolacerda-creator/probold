/* Movimento do site: máscara de texto, parallax em planos, letreiro e palco dos serviços.
   Um só requestAnimationFrame por rolagem, mexendo apenas em transform, opacity e clip-path. */
(() => {
  const $$ = s => [...document.querySelectorAll(s)];
  const raiz = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const vai = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  const sai = x => 1 - (1 - x) ** 3;
  const novo = (cls, i) => { const e = document.createElement('span'); if (cls) e.className = cls; if (i != null) e.style.setProperty('--i', i); return e; };

  /* ---- texto: separa em palavras sem perder os destaques ---- */
  function palavras(el, faz) {
    let i = 0;
    const anda = no => [...no.childNodes].forEach(f => {
      if (f.nodeType === 1) return f.hasAttribute('data-cubo') ? void i++ : anda(f);
      if (f.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      f.textContent.split(/(\s+)/).forEach(t => frag.append(t.trim() ? faz(t, i++) : t));
      f.replaceWith(frag);
    });
    anda(el);
  }
  const mascara = el => palavras(el, (t, i) => { const m = novo('pl', i), s = novo(); s.textContent = t; m.append(s); return m; });
  $$('[data-sobe]').forEach(mascara); $$('.sv h3').forEach(mascara);
  const acesas = $$('[data-acende]').map(el => { const ws = []; palavras(el, t => { const s = novo(); s.textContent = t; ws.push(s); return s; }); return { el, ws }; });

  /* ---- letreiro: repete até cobrir a tela ---- */
  const fitas = $$('[data-fita]').map(el => {
    const um = el.firstElementChild; el.append(...[1, 2, 3].map(() => um.cloneNode(true)));
    return { el, um, dir: +el.dataset.fita, x: 0, larg: 1 };
  });

  raiz.classList.add('vivo'); raiz.classList.remove('antes');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .2, rootMargin: '0px 0px -10% 0px' });
  const partida = () => requestAnimationFrame(() => { raiz.classList.add('pronto'); $$('[data-sobe]').forEach(e => io.observe(e)); $$('[data-cubo]').forEach(t => t.comeca()); });
  Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 900))]).then(partida);

  /* ---- título: 44 cubo girando e 30 neon em cada palavra ---- */
  $$('[data-cubo]').forEach(trio => {
    const nomes = [...trio.querySelectorAll('b')].map(b => b.textContent);
    const leitor = novo('so-leitor'); leitor.textContent = trio.textContent.trim();
    const faces = nomes.map(n => {
      const f = novo('face'), luz = novo('luz'); f.setAttribute('aria-hidden', 'true');
      f.textContent = n; luz.textContent = n; f.append(luz); return f;
    });
    trio.replaceChildren(leitor, ...faces);
    const GIRO = { duration: 750, easing: 'cubic-bezier(.65,0,.35,1)' }, lado = g => `translateZ(-.62em) rotateX(${g}deg) translateZ(.62em)`;
    let i = 0, visivel = true, parado = false;
    // apagada, falha uma vez e firma acesa (menos de 3 piscadas por segundo)
    const acende = f => { const luz = f.lastElementChild; luz.style.opacity = 1; luz.animate([[0, 0], [.8, .06], [.8, .19], [0, .2], [0, .46], [.7, .47], [1, 1]].map(([opacity, offset]) => ({ opacity, offset })), { duration: 900 }); };
    const entra = f => { f.classList.add('frente'); return f.animate([{ transform: lado(-90) }, { transform: lado(0) }], GIRO).finished.then(() => acende(f), () => {}); };
    function gira() {
      if (!visivel || parado || document.hidden) return;
      const sai = faces[i]; i = (i + 1) % faces.length;
      sai.animate([{ transform: lado(0) }, { transform: lado(90) }], GIRO).finished.then(() => { sai.classList.remove('frente'); sai.lastElementChild.style.opacity = 0; }, () => {});
      entra(faces[i]);
    }
    new IntersectionObserver(es => { visivel = es[0].isIntersecting; }).observe(trio);
    trio.addEventListener('pointerenter', e => { parado = e.pointerType === 'mouse'; });
    trio.addEventListener('pointerleave', () => { parado = false; });
    faces[0].classList.add('frente'); faces[0].style.opacity = 0;
    trio.comeca = () => { setTimeout(() => { faces[0].style.opacity = ''; entra(faces[0]); setInterval(gira, 3300); }, 380); };
  });

  /* ---- medidas: feitas uma vez, sem as transformações ---- */
  const pars = $$('[data-par]').map(el => ({ el, v: +el.dataset.par }));
  const lados = $$('[data-lado]').map(el => ({ el, v: +el.dataset.lado }));
  const cresce = $$('[data-cresce]').map(el => ({ el }));
  const dentro = $$('[data-dentro]').map(el => ({ el }));
  const palco = document.getElementById('palco');
  const cenas = $$('.sv').map(el => ({ el, num: el.querySelector('.sv-num'), img: el.querySelector('img'), obj: el.querySelector('.sv-obj'), txt: el.querySelector('p') }));
  const passos = $$('.passos i');
  let vh = 1, vw = 1, palcoY = 0;
  function mede() {
    vh = innerHeight; vw = raiz.clientWidth;
    [...pars, ...cresce].forEach(o => { o.el.style.transform = ''; });
    [...pars, ...lados, ...cresce, ...dentro, ...acesas].forEach(o => {
      const r = (o.el.matches('[data-dentro]') ? o.el.parentElement : o.el).getBoundingClientRect(); o.y = r.top + scrollY; o.h = r.height;
    });
    fitas.forEach(f => { f.larg = f.um.getBoundingClientRect().width || 1; });
    palcoY = palco.getBoundingClientRect().top + scrollY;
    desenha();
  }

  const CORTES = [null, w => `inset(${(1 - w) * 100}% 0 0 0)`, w => `inset(0 0 0 ${(1 - w) * 100}%)`, w => `inset(0 0 ${(1 - w) * 100}% 0)`, w => `inset(0 ${(1 - w) * 100}% 0 0)`];
  function desenha() {
    const y = scrollY, meio = y + vh / 2, perto = o => o.y < y + vh * 1.3 && o.y + o.h > y - vh * .3;
    pars.forEach(o => { if (perto(o)) o.el.style.transform = `translate3d(0,${((meio - o.y - o.h / 2) * o.v).toFixed(1)}px,0)`; });
    lados.forEach(o => { if (perto(o)) o.el.style.transform = `translate3d(${(y * o.v).toFixed(1)}px,0,0)`; });
    dentro.forEach(o => { if (perto(o)) o.el.style.transform = `translate3d(0,${(lim((meio - o.y - o.h / 2) / vh, -1, 1) * 5).toFixed(2)}%,0) scale(1.12)`; });
    cresce.forEach(o => { if (perto(o)) o.el.style.transform = `scale(${(.88 + .12 * sai(lim((y + vh - o.y) / (vh * .7)))).toFixed(4)})`; });
    acesas.forEach(({ ws, ...o }) => {
      if (!perto(o)) return;
      const p = lim((y + vh * .82 - o.y) / (o.h + vh * .28)) * (ws.length + 4);
      ws.forEach((w, i) => { w.style.opacity = (.22 + .78 * lim((p - i) / 4)).toFixed(2); });
    });
    // palco: p = 0..4, uma cena por número inteiro
    const p = Math.min(cenas.length - .4, (y - palcoY) / (vh * .85));
    if (p < -1.4) return;
    cenas.forEach((c, i) => {
      const q = p - i, w = i ? vai(lim((q + .62) / .5)) : 1, fora = w <= 0 || q > 1.05;
      c.el.style.visibility = fora ? 'hidden' : '';
      if (fora) return;
      c.el.style.clipPath = w < 1 ? CORTES[i](w) : '';
      const chega = sai(lim((q + .48) / .4)), k = lim(q, -1, 1);
      c.num.style.transform = `translate3d(${(k * -vw * .22).toFixed(1)}px,0,0)`;
      c.img.style.transform = `translate3d(0,${(-9.5 - k * 9).toFixed(2)}%,0)`;
      c.obj.style.transform = `translate3d(0,${(k * -vh * .16).toFixed(1)}px,0) rotate(${(k * -14).toFixed(2)}deg) scale(${(.5 + .5 * chega).toFixed(3)})`;
      c.obj.style.setProperty('--falta', (1 - lim((q + .34) / .34)).toFixed(3));
      c.el.style.setProperty('--sob', (1 - chega).toFixed(3));
      c.txt.style.opacity = lim((q + .3) / .22).toFixed(2);
    });
    passos.forEach((s, i) => s.style.setProperty('--v', lim(p - i + (i ? .3 : 1)).toFixed(2)));
  }

  let pedido = 0;
  addEventListener('scroll', () => { pedido = pedido || requestAnimationFrame(() => { pedido = 0; desenha(); }); }, { passive: true });
  let larguraAntes = innerWidth, t;
  // no celular a barra de endereço muda a altura: só remede se a largura mudar ou a altura mudar muito
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (innerWidth !== larguraAntes || Math.abs(innerHeight - vh) > 140) { larguraAntes = innerWidth; mede(); } }, 120); });
  addEventListener('load', mede); if (document.fonts) document.fonts.ready.then(mede);
  mede();

  /* ---- letreiros: andam devagar, aceleram com a rolagem, param fora da tela ---- */
  const visiveis = new Set();
  let antes = 0, ultY = scrollY, vel = 0, rodando = false;
  function corre(agora) {
    if (!visiveis.size || document.hidden) { rodando = false; return; }
    const dt = Math.min(50, agora - (antes || agora)); antes = agora;
    vel += (Math.abs(scrollY - ultY) - vel) * .12; ultY = scrollY;
    visiveis.forEach(f => {
      f.x = (f.x + dt * .045 + vel * .35) % f.larg;
      const x = f.dir < 0 ? -f.x : f.x - f.larg;
      [...f.el.children].forEach(s => { s.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; });
    });
    requestAnimationFrame(corre);
  }
  const liga = () => { if (!rodando && visiveis.size) { rodando = true; antes = 0; ultY = scrollY; requestAnimationFrame(corre); } };
  const ioF = new IntersectionObserver(es => { es.forEach(e => { const f = fitas.find(x => x.el === e.target); e.isIntersecting ? visiveis.add(f) : visiveis.delete(f); }); liga(); });
  fitas.forEach(f => ioF.observe(f.el));
  document.addEventListener('visibilitychange', liga);

  /* ---- 11: a foto inclina com o mouse ---- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) $$('[data-inclina]').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 12).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 12).toFixed(2) + 'deg');
    });
    el.addEventListener('pointerleave', () => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); });
  });
})();
