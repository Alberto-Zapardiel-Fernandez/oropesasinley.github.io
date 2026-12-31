// Hilo aparte para dibujar las texturas durante la carga (v38)
importScripts('pixeles.js'+self.location.search);
let P = null; onmessage = e => { const m = e.data; if (m.ruido) { P = PIXELES(m.ruido, { d: m.paja }); return; } const { k, W, rel } = m, { d, H } = P.calcula(k, W), r = rel && P.FU[k] ? P.relieve(k, H) : null; postMessage({ k, d, r }, r ? [d.buffer, r.buffer] : [d.buffer]); };
