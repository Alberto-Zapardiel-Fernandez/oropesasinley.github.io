// Fumar (tecla Z o botón) y las teclas que se ven junto a cada cosa de la pantalla en el ordenador.
// El paquete se compra en el estanco de la plaza; la marca es inventada.
window.FUMAR = (() => {
  const MAX = 100, DURA = 42; let c = null, tH = 0, ult = 0; const inv = partida.inv; if (!(inv.tabaco >= 0)) inv.tabaco = 0;
  /* ---- el cigarro, en la mano derecha ---- */
  const lam = h => new THREE.MeshLambertMaterial({ color: color(h) }), pit = new THREE.Group(), papel = new THREE.Mesh(new THREE.CylinderGeometry(.0055, .0055, .06, 6), lam('#f4f1ea')), boq = new THREE.Mesh(new THREE.CylinderGeometry(.0058, .0058, .022, 6), lam('#d08a3a')), brasa = new THREE.Mesh(new THREE.SphereGeometry(.0075, 6, 5), new THREE.MeshBasicMaterial({ color: 0xff6a2a, toneMapped: false }));
  boq.position.y = -.02; pit.add(papel, boq, brasa); pit.position.set(.012, -.335, .045); pit.rotation.set(1.25, 0, -.35); pit.scale.setScalar(1.4);
  const largo = k => { papel.scale.y = Math.max(.05, k); papel.position.y = -.01+.03*k; brasa.position.y = -.008+.06*k; };
  const sinSitio = () => { const i = GRAFICA.interior; return i && i.id != 'casino'; }; // en La Erótica hacen la vista gorda
  function enciende() {
    if (est != 'juego' || J.muerto) return; if (c) return apaga('Lo has apagado');
    if (!inv.tabaco) return nota('No te queda tabaco. Lo venden en el estanco de la plaza', 3);
    if (J.coche) return nota('Bájate del coche para fumar', 2); if (sinSitio()) return nota('Aquí dentro no se fuma', 2); if (J.rod || J.sub || window.enRitmo) return;
    inv.tabaco--; J.arma = 'punos'; J.rec = 0; c = { t: 0, tos: 0, v: J.vida }; largo(1); J.m.B[4].add(pit); ruido(.12, 2600, .05, 0); setTimeout(() => ruido(.25, 900, .04, 0), 130); nota(`Te enciendes uno · te quedan ${inv.tabaco}`, 2); salva(); pinta(); }
  function apaga(t) { if (!c) return; c = null; if (pit.parent) pit.parent.remove(pit); for (const i of [3, 4]) delete J.m.B[i].fu; if (t) nota(t, 1.6); pinta(); }
  const va = (b, x, y, z, k) => { const p = b.fu || (b.fu = [b.rotation.x, b.rotation.y, b.rotation.z]); p[0] += (x-p[0])*k; p[1] += (y-p[1])*k; p[2] += (z-p[2])*k; b.rotation.set(p[0], p[1], p[2]); };
  function tic(dt) { pinta(); if (!c) return; if (est != 'juego') return;
    if (pit.parent != J.m.B[4]) J.m.B[4].add(pit); // por si se ha cambiado de ropa
    if (J.muerto || J.coche || J.rod || J.arma != 'punos' || (J.m.puno || 0) > .3) return apaga('Se te ha caído el cigarro'); if (sinSitio()) return apaga('Lo apagas antes de entrar'); if (J.vida < c.v-6) return apaga('Se te ha caído el cigarro'); c.v = J.vida;
    c.t += dt; const T = 6.2, q = (c.t%T)/T, chupa = c.t > .5 && q > .14 && q < .38, suelta = q > .42 && q < .6, k = Math.min(1, dt*7), B = J.m.B, corre = J.v > 4.6; largo(1-.8*c.t/DURA);
    if (corre) { c.tos -= dt; if (c.tos <= 0) { c.tos = azar(5, 3); globo(J, elegir(['Cof, cof…', '¡Cof! Uf…', 'Cof… el tabaco, que no perdona.'])); if (J.vida > 12) { J.vida -= 1; c.v = J.vida; } } for (const i of [3, 4]) delete B[i].fu; }
    else if (chupa) { va(B[3], -.95, .4, .4, k); va(B[4], -2, 0, .4, k); } else { va(B[3], -.3, 0, -.1, k); va(B[4], -1.0, 0, .1, k); }
    brasa.scale.setScalar(chupa ? 1.8 : 1);
    if ((tH -= dt) <= 0) { tH = .15; const s = J.m.scale.y || 1, y = J.y+1.5*s-(J.agach ? .5 : 0), a = J.a, sx = Math.sin(a), sz = Math.cos(a); if (suelta && !corre) particula(J.x+sx*.2, y, J.z+sz*.2, sx*.5+azar(.1, -.1), azar(.28, .12), sz*.5+azar(.1, -.1), azar(2.2, 1.4), azar(.2, .12), '#d8d6d0', .32, -.05, .35); else if (Math.random() < .45) particula(J.x+sx*.28-sz*.2, y-.42, J.z+sz*.28+sx*.2, azar(.05, -.05), .3, azar(.05, -.05), 1.5, .045, '#d8d6d0', .22, -.05, .2); }
    if (c.t > DURA) { apaga(); globo(J, elegir(['El último… de hoy.', 'Lo dejo el lunes.', 'Al cenicero, no al suelo.'])); } }
  { const v0 = vecindad; vecindad = function(dt) { v0(dt); tic(dt); }; }

  /* ---- comprar y mochila ---- */
  const compra = n => { inv.tabaco += n; nota(`Tabaco: llevas ${inv.tabaco} · ${TACTIL ? 'botón del cigarro' : 'tecla Z'} para fumar`, 4); pitido(1046, .08); salva(); pinta(); };
  const tienda = () => [{ n: 'Paquete «Bellota» (20 cigarros)', s: inv.tabaco+20 > MAX ? 'No te cabe más' : `5 € · llevas ${inv.tabaco} · solo mayores de 18`, p: 5, no: inv.tabaco+20 > MAX, f: () => compra(20) }, { n: 'Cigarro suelto', s: inv.tabaco >= MAX ? 'No te cabe más' : '1 € · te lo da por no oírte', p: 1, no: inv.tabaco >= MAX, f: () => compra(1) }];
  const mochila = () => [{ n: `Tabaco × ${inv.tabaco}`, s: c ? 'Ya tienes uno encendido' : inv.tabaco ? 'Fumarse uno (tecla Z). Si corres con él, toses' : 'No te queda. Lo venden en el estanco de la plaza', p: 0, no: !inv.tabaco || !!c, f: () => { cierraTienda(); enciende(); } }];

  /* ---- botón y teclas a la vista ---- */
  const css = document.createElement('style'); css.textContent = `#b-fuma{position:absolute;left:calc(196px + var(--sl));top:calc(90px + var(--sa));width:44px;height:44px;display:grid;place-items:center;background:#1b1715d0;border-radius:50%;pointer-events:auto;touch-action:none;color:var(--hueso);border:0;padding:0}#b-fuma[hidden]{display:none}#b-fuma[aria-pressed=true]{background:var(--pim)}#b-fuma b{position:absolute;right:-4px;top:-4px;min-width:20px;height:20px;padding:0 4px;box-sizing:border-box;border-radius:10px;background:var(--hueso);color:var(--tinta);font:700 13px/20px 'Barlow Semi Condensed',Arial,sans-serif;text-align:center}.bajo #b-fuma{left:calc(178px + var(--sl));top:calc(74px + var(--sa))}
.tk{position:absolute;min-width:20px;height:20px;padding:0 4px;box-sizing:border-box;border-radius:4px;background:var(--hueso);color:var(--tinta);font:700 14px/20px 'Barlow Semi Condensed',Arial,sans-serif;font-style:normal;text-align:center;text-shadow:none;box-shadow:0 2px 0 #0007;pointer-events:none}.tactil .tk{display:none}#b-chat .tk,#b-fuma .tk,#b-moch .tk,#b-pausa .tk{left:50%;bottom:-9px;transform:translateX(-50%)}#b-pausa{position:relative}#tk-mapa{left:calc(118px + var(--sl));top:calc(112px + var(--sa))}.bajo #tk-mapa{left:calc(100px + var(--sl));top:calc(96px + var(--sa))}#arma .tk{position:static;order:-1;align-self:center}body:not(.tactil) #estr{margin-top:6px}`; document.head.append(css);
  const b = document.createElement('button'); b.id = 'b-fuma'; b.hidden = true; b.innerHTML = '<svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 16h14v3.500H2zM19 16v3.500M22 16v3.500M18.500 12.500c0-2-2.500-2-2.500-4s2-2 2-4M22 12.500c0-3-1.500-3.500-1.500-5.500"/></svg><b></b>'; $('#b-chat').after(b); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); enciende(); });
  const tk = (q, t) => { const p = $(q); if (!p) return; const i = document.createElement('i'); i.className = 'tk'; i.textContent = t; i.setAttribute('aria-hidden', 'true'); p.append(i); }; tk('#b-chat', 'Y'); tk('#b-fuma', 'Z'); tk('#b-moch', 'I'); tk('#b-pausa', 'P'); tk('#arma', 'Q'); { const i = document.createElement('i'); i.id = 'tk-mapa'; i.className = 'tk'; i.textContent = 'M'; i.setAttribute('aria-hidden', 'true'); $('#mini').after(i); }
  function pinta() { const v = est == 'juego' && !J.coche && !J.muerto && (inv.tabaco > 0 || !!c) ? 1+inv.tabaco*2+(c ? 1 : 0) : 0; if (v == ult) return; ult = v; b.hidden = !v; b.querySelector('b').textContent = inv.tabaco; b.setAttribute('aria-pressed', c ? 'true' : 'false'); b.setAttribute('aria-label', c ? 'Apagar el cigarro' : 'Fumar'); }
  addEventListener('keydown', e => { if (e.code != 'KeyZ' || e.repeat || est != 'juego' || window.enRitmo || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return; enciende(); });
  return { enciende, apaga, tienda, mochila, get c() { return c; }, b };
})();
