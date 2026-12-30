// Dedos que se quedan pillados. A veces el móvil no avisa de que un dedo se ha levantado (gesto del sistema, aviso, llamada…)
// y el juego lo seguía dando por apoyado. Aquí se lleva la cuenta y se da por levantado el que ya no está. Igual en los tres juegos.
(() => {
  const vivos = new Map(); let dedos = [], espera = 0;
  const levanta = id => { const v = vivos.get(id); if (!v) return; vivos.delete(id); let e; try { e = new PointerEvent('pointercancel', { pointerId: id, pointerType: 'touch', bubbles: true }); } catch (x) { return; } (v.en && v.en.isConnected ? v.en : document.body || document).dispatchEvent(e); };
  const todos = () => [...vivos.keys()].forEach(levanta), op = { capture: true, passive: true };
  // si este es el único dedo, los de antes ya no están; va antes que el juego
  addEventListener('pointerdown', e => { if (e.pointerType != 'touch') return; if (e.isPrimary) [...vivos.keys()].forEach(k => k != e.pointerId && levanta(k)); vivos.set(e.pointerId, { en: e.target, x: e.clientX, y: e.clientY }); }, op);
  addEventListener('pointermove', e => { const v = vivos.get(e.pointerId); if (v) { v.x = e.clientX; v.y = e.clientY; } }, op);
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { vivos.delete(e.pointerId); }, op);
  // con varios dedos a la vez: si hay más apuntados que tocando la pantalla, sobra el que no tiene un toque de verdad en su sitio
  const cuenta = () => { if (vivos.size <= dedos.length) return; const libres = new Set(vivos.keys()); for (const [x, y] of dedos) { let m = null, d = 1e9; for (const k of libres) { const v = vivos.get(k), q = Math.hypot(v.x-x, v.y-y); if (q < d) { d = q; m = k; } } libres.delete(m); } libres.forEach(levanta); };
  for (const t of ['touchstart', 'touchend', 'touchcancel']) addEventListener(t, e => { dedos = [...e.touches].map(t => [t.clientX, t.clientY]); clearTimeout(espera); espera = setTimeout(cuenta, 90); }, op);
  addEventListener('touchmove', e => { dedos = [...e.touches].map(t => [t.clientX, t.clientY]); }, op);
  addEventListener('blur', todos); addEventListener('pagehide', todos); document.addEventListener('visibilitychange', () => document.hidden && todos());
  window.DEDOS_VIVOS = vivos;
})();
// El toque que abre un menú no puede pulsar también el botón que aparece justo debajo del dedo (pausa y «Seguir», por ejemplo).
(() => {
  let en = null, t0 = 0, arr = 0;
  addEventListener('pointerdown', e => { en = e.target; t0 = performance.now(); arr = 0; }, true);
  addEventListener('click', e => { if (!e.isTrusted || !e.detail || !en) return; const mal = arr > 10 || performance.now()-t0 < 900 && e.target != en && !en.contains(e.target) && !e.target.contains(en) || en.isConnected && en.closest && !!en.closest('#hud') && !!e.target.closest('.capa'); if (mal) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  // Con el móvil de pie la pantalla va girada y el navegador no sabe arrastrar las listas: se arrastran aquí, con su inercia.
  let a = null, raf = 0; const pasa = n => { const c = getComputedStyle(n); return [n.scrollWidth > n.clientWidth+2 && /auto|scroll/.test(c.overflowX), n.scrollHeight > n.clientHeight+2 && /auto|scroll/.test(c.overflowY)]; };
  const busca = n => { for (; n && n.nodeType == 1 && n != document.body; n = n.parentElement) { const [x, y] = pasa(n); if (x || y) return n; } return null; };
  addEventListener('pointerdown', e => { cancelAnimationFrame(raf); a = null; if (!window.GIR || e.pointerType != 'touch' || !e.isPrimary) return; const n = busca(e.target); if (n) a = { n, id: e.pointerId, x: e.clientX, y: e.clientY, vx: 0, vy: 0, t: performance.now() }; }, true);
  addEventListener('pointermove', e => { if (!a || e.pointerId != a.id) return; const dx = e.clientX-a.x, dy = e.clientY-a.y, t = performance.now(), dt = Math.max(1, t-a.t); arr += Math.abs(dx)+Math.abs(dy); a.x = e.clientX; a.y = e.clientY; a.t = t; if (arr <= 10) return; a.n.scrollLeft -= dy; a.n.scrollTop += dx; a.vx = a.vx*.6-dy/dt*.4; a.vy = a.vy*.6+dx/dt*.4; }, true);
  const fin = e => { if (!a || e.pointerId != a.id) return; const q = a; a = null; if (performance.now()-q.t > 80) return; let t1 = performance.now(); const sigue = t => { const dt = Math.min(40, t-t1); t1 = t; q.n.scrollLeft += q.vx*dt; q.n.scrollTop += q.vy*dt; const k = Math.exp(-dt/260); q.vx *= k; q.vy *= k; if (Math.abs(q.vx)+Math.abs(q.vy) > .02) raf = requestAnimationFrame(sigue); }; raf = requestAnimationFrame(sigue); };
  addEventListener('pointerup', fin, true); addEventListener('pointercancel', fin, true);
})();
