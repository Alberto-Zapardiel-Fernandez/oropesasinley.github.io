// Calle Botica (la de la pastelería): las esquinas que la estrechaban se retiran medio metro para que quepa un coche.
// Cada esquina: [x, z de antes, x, z de ahora], en decímetros. Va después de «cierres.js» y antes de levantar las casas.
{ const M = [[-1216.7,-254,-1217,-255],[-1114.7,-324,-1118,-328],[-908.7,-487.3,-909,-488],[-902.7,-445.3,-900,-442],[-997.3,-368.7,-997,-368],[-1088.7,-308.7,-1086,-305],[-1104.5,-292.7,-1102,-290],[-1105,-290,-1104,-289],[-1022.7,-355.3,-1022,-355],[-1181,-239,-1178,-235],[-1181.3,-238.7,-1179,-235],[-1262.7,-179.3,-1262,-178],[-1115,-324,-1118,-328],[-1111,-325,-1118,-334],[-975,-428,-979,-433]];
  const retira = a => { for (let i = 0; i < a.length; i += 2) for (const q of M) if (Math.abs(a[i]-q[0]) < .3 && Math.abs(a[i+1]-q[1]) < .3) { a[i] = q[2]; a[i+1] = q[3]; break; } };
  for (const c of OROPESA.casas) retira(c[4]); for (const c of OROPESA.muros) retira(c[1]);
  for (const c of OROPESA.calles) if (/Botica/.test(c[0])) c[2] = c[2].map(w => Math.max(w, 17)); }
