// Núcleo rápido (v38). Se carga justo después de three.js. No cambia nada de lo que se ve: hace el mismo trabajo con menos cuentas.
(() => {
  // Math.hypot es muy lenta en todos los navegadores y además crea basura en cada llamada; el juego la usa miles de veces por fotograma
  const lenta = Math.hypot, raiz = Math.sqrt;
  Math.hypot = function (a, b, c) { const n = arguments.length; return n === 2 ? raiz(a*a+b*b) : n === 3 ? raiz(a*a+b*b+c*c) : lenta.apply(Math, arguments); };

  // Matrices de la escena. three.js las rehacía todas en cada fotograma, también las de lo que está escondido o no se ha movido.
  // Aquí se salta lo escondido (se pone al día en cuanto vuelve a verse) y lo que sigue igual que en el fotograma anterior.
  let vuelta = 0, hechas = 0;
  const igual = (o, e) => { const p = o.position, q = o.quaternion, s = o.scale; return e[0] === p.x && e[1] === p.y && e[2] === p.z && e[3] === q._x && e[4] === q._y && e[5] === q._z && e[6] === q._w && e[7] === s.x && e[8] === s.y && e[9] === s.z; };
  const apunta = (o, e) => { const p = o.position, q = o.quaternion, s = o.scale; e[0] = p.x; e[1] = p.y; e[2] = p.z; e[3] = q._x; e[4] = q._y; e[5] = q._z; e[6] = q._w; e[7] = s.x; e[8] = s.y; e[9] = s.z; };
  function pon(o, padre, forzar) {
    if (!o.visible) { o._atras = true; return; }
    let cambia = forzar || o._atras === true || o.matrixWorldNeedsUpdate || o._padre !== padre;
    if (o.matrixAutoUpdate) { const e = o._ult || (o._ult = new Float64Array(10).fill(NaN)); if (!igual(o, e)) { apunta(o, e); o.updateMatrix(); cambia = true; } }
    if (cambia) { hechas++; o._atras = false; o._padre = padre; if (o.matrixWorldAutoUpdate) { if (padre === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(padre.matrixWorld, o.matrix); } o.matrixWorldNeedsUpdate = false; }
    if (cambia && o.isSkinnedMesh) { if (o.bindMode === 'attached') o.bindMatrixInverse.copy(o.matrixWorld).invert(); else o.bindMatrixInverse.copy(o.bindMatrix).invert(); }
    const h = o.children; for (let i = 0, n = h.length; i < n; i++) { const c = h[i]; if (c.updateMatrixWorld !== normal && c.updateMatrixWorld !== piel && c.visible) { c.updateMatrixWorld(cambia || c._atras === true); c._atras = false; } else pon(c, o, cambia); }
  }
  const normal = THREE.Object3D.prototype.updateMatrixWorld, piel = THREE.SkinnedMesh.prototype.updateMatrixWorld;
  // al sacar una pieza de su sitio se olvida de quién colgaba: si vuelve, se recoloca
  const saca = THREE.Object3D.prototype.remove; THREE.Object3D.prototype.remove = function (...L) { for (const o of L) if (o) o._padre = undefined; return saca.apply(this, L); };
  // Los planos transparentes de dos caras (letreros, marcas, humo) se dibujaban dos veces y, peor, three.js rehacía su programa dos veces por fotograma.
  // Son de un solo color por píxel, así que de una pasada quedan exactamente igual.
  const Basico = THREE.MeshBasicMaterial; try { THREE.MeshBasicMaterial = class MeshBasicMaterial extends Basico { constructor(o) { super(o); this.forceSinglePass = true; } }; } catch (e) {}
  // Lienzos perezosos: un cartel no se dibuja hasta que va a verse, y en cuanto está en la tarjeta gráfica se suelta su copia.
  // Si algún día hay que volver a subirlo, se dibuja otra vez igual. «sem» = [leer, poner] la semilla del azar de quien dibuja: así sale el mismo dibujo y no se altera nada de lo demás.
  const nada = () => MUDO, MUDO = new Proxy(function () {}, { get: (t, k) => k === 'width' || k === 'height' ? 0 : k === Symbol.toPrimitive ? () => 0 : k === 'measureText' ? () => ({ width: 0 }) : nada, set: () => true, apply: () => MUDO });
  function lienzo(w, h, f, o = {}) { const e = o.e || 1, W = Math.floor(w*e), H = Math.floor(h*e), t = new THREE.CanvasTexture({ width: W, height: H }); let c = null, s0 = 0; if (o.sem) { s0 = o.sem[0](); f(MUDO, w, h); }
    const haz = () => { c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); if (e != 1) x.scale(e, e); if (o.centro) { x.textAlign = 'center'; x.textBaseline = 'middle'; } let s1; if (o.sem) { s1 = o.sem[0](); o.sem[1](s0); } f(x, w, h); if (o.sem) o.sem[1](s1); return c; };
    Object.defineProperty(t.source, 'data', { configurable: true, get: () => c || haz(), set: v => { c = v; } }); t.onUpdate = () => { if (c) { c.width = c.height = 0; c = null; } }; t.encoding = THREE.sRGBEncoding; t.anisotropy = o.an || 4; t.suelta = t.perezosa = true; return t; }
  // al salir de un local, sus carteles dejan la tarjeta gráfica (al volver a entrar se dibujan de nuevo)
  const sueltaLocal = m => { for (const mt of [].concat(m.material || [])) for (const k of ['map', 'emissiveMap']) if (mt[k] && mt[k].perezosa) mt[k].dispose(); };
  window.NUCLEO = { lienzo, sueltaLocal, matrices(E) { hechas = 0; pon(E, null, false); return hechas; } };
})();
