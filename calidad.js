// Calidad gráfica: niveles listos, opciones sueltas, ajuste automático, prueba del equipo y fotos.
{
  const PC = window.PC, T = window.THREE, E = PC.Escena.prototype, espera = ms => new Promise(r => setTimeout(r, ms));
  const dpr = () => Math.max(1, Math.min(4, devicePixelRatio || 1)), FACT = [1, .84, .7, .58, .48, .4];

  // qué trae cada nivel. aa: bordes, som: sombras, luz: luces, bri: brillo, ao: sombra de contacto, ref: reflejo en la mesa, nit: nitidez, det: detalle, fps: tope (0 = sin tope), din: baja sola la definición
  const BASE = {
    baja: { aa: 0, som: 1, luz: 0, gi: 1, bri: 0, ao: 0, ref: 0, nit: 0, det: 0, fps: 60, din: 1 }, media: { aa: 4, som: 1, luz: 0, gi: 1, bri: 1, ao: 0, ref: 0, nit: 1, det: 1, fps: 60, din: 1 },
    alta: { aa: 4, som: 2, luz: 1, gi: 1, bri: 1, ao: 1, ref: 0, nit: 0, det: 1, fps: 60, din: 1 }, ultra: { aa: 4, som: 3, luz: 2, gi: 1, bri: 2, ao: 2, ref: 1, nit: 0, det: 2, fps: 0, din: 0 }
  }, PR = { baja: [.8, 1], media: [1, 1.5], alta: [1.25, 2], ultra: [2, 3] }; // definición de cada nivel en pantallas comunes y en las finas
  PC.NIVEL = { baja: 'Baja', media: 'Media', alta: 'Alta', ultra: 'Ultra' };
  PC.calidadDe = n => { const d = dpr(), q = PR[n] || PR.media, p = d < 1.5 ? q[0] : Math.min(q[1], n === 'ultra' ? Math.max(2, d) : d); return { ...(BASE[n] || BASE.media), ...(matchMedia('(pointer:fine)').matches ? { fps: 0, ...(n === 'baja' ? { aa: 2 } : {}) } : {}), res: Math.max(25, Math.min(200, Math.round(p / d * 20) * 5)) }; };
  // qué se puede elegir suelto
  PC.GRAF = [
    ['res', 'Resolución', [[50, '50 %'], [70, '70 %'], [85, '85 %'], [100, '100 %'], [125, '125 %'], [150, '150 %'], [200, '200 %']], 'Es lo que más pesa. 100 % es la definición real de tu pantalla.'],
    ['aa', 'Bordes suaves', [[0, 'No'], [2, '2x'], [4, '4x'], [8, '8x']]],
    ['som', 'Sombras', [[0, 'No'], [1, 'Medias'], [2, 'Altas'], [3, 'Ultra']]],
    ['luz', 'Luces', [[0, 'Pocas'], [1, 'Todas'], [2, 'Con sombra propia']]],
    ['gi', 'Luz que rebota', [[0, 'No'], [1, 'Sí']], 'El sol entra por la ventana y las luces de colores tiñen todo el cuarto.'],
    ['bri', 'Brillo de las luces', [[0, 'No'], [1, 'Normal'], [2, 'Amplio']]],
    ['ao', 'Sombra de contacto', [[0, 'No'], [1, 'Normal'], [2, 'Alta']], 'Oscurece los rincones y donde una cosa apoya sobre otra.'],
    ['ref', 'Reflejo en la mesa', [[0, 'No'], [1, 'Sí'], [2, 'Definido']]],
    ['nit', 'Nitidez', [[0, 'No'], [1, 'Suave'], [2, 'Fuerte']]],
    ['det', 'Detalle de los modelos', [[0, 'Bajo'], [1, 'Normal'], [2, 'Alto']]],
    ['fps', 'Tope de cuadros por segundo', [[30, '30'], [60, '60'], [0, 'Sin tope']]],
    ['din', 'Bajar sola la definición si se traba', [[0, 'No'], [1, 'Sí']]]
  ];
  PC.sanoG = g => { const b = PC.calidadDe('media'), o = {}; for (const [k, , l] of PC.GRAF) { const v = Number(g?.[k]); o[k] = l.some(q => q[0] === v) ? v : k === 'res' && v >= 25 && v <= 200 ? Math.round(v) : b[k]; } return o; };

  Object.defineProperties(E, Object.getOwnPropertyDescriptors({
    // aplica las opciones. modo es el nombre del nivel, 'propia' o 'auto'
    ajusta(G, modo = this.modoC) {
      const R = this.R, a = this.G; this.G = G = { ...G }; this.sinGI = !G.gi; this.modoC = modo; this.lz[1].visible = this.lz[3].visible = G.luz > 0;
      const sz = [0, 512, 1024, 1536][G.som], s = this.sol.shadow; this.sol.castShadow = !!sz; if (sz && (s.mapSize.x !== sz || !a)) { s.mapSize.set(sz, sz); s.map?.dispose(); s.map = null; s.mapPass?.dispose(); s.mapPass = null; s.radius = [0, 5, 9, 13][G.som]; s.blurSamples = [0, 9, 16, 25][G.som]; }
      for (const l of [this.lamp, this.lz[0]]) l.castShadow = G.luz > 1 && G.som > 0;
      this.rel.castShadow = !!sz; this.gms = this.porDef = null; this.nGms = 0; this.div = [1, 1]; this.tan = this.veto = this.kPend = null; this.yaMovio = 0; this.eTan = this.uTan = 0; this.motor.ajusta({ aa: G.aa, bri: G.bri, ao: G.ao, ref: G.ref, nit: G.nit }); this.pr0 = Math.min(4, G.res / 100 * dpr()); this.nq = [0, 0]; this.techo = [0, 0]; this.quAnt = undefined; this.aplica(1); R.shadowMap.needsUpdate = true;
      if (PC.detalle !== G.det) { const era = PC.detalle; PC.detalle = G.det; PC.chico = G.det === 0; if (this.listo && era !== undefined) this.rehace(); } if (this.S) this.ambiente(this.S); this.sucio = 6;
    },
    // vuelve a armar todos los modelos con el detalle nuevo
    rehace() { const S = this.S; if (!S) return; PC.olvida?.(); for (const k of [...this.P.keys()]) this.quita(k); this.K = {}; this.listo = false; this.sinVista = 1; try { this.arma2(S); } finally { this.sinVista = 0; this.listo = true; } },
    get nv() { return this.nq?.[this.qu ? 1 : 0] || 0; },
    aplica(qu) { this.qu = qu; const s = this.sucio, pr = Math.max(.3, this.pr0 * FACT[this.nv]); if (Math.abs(this.R.getPixelRatio() - pr) > .001) { this.R.setPixelRatio(pr); this.mide(); } this.sucio = Math.max(s, 1); }, // con 1 alcanza: así cambiar la definición no cuenta como movimiento
    nivel(n) { this.nq[this.qu ? 1 : 0] = n; if (this.qu && this.nq[0] < n) this.nq[0] = n; this.tNivel = performance.now(); this.aplica(this.qu); },
    // si el equipo no llega baja la definición, y si le sobra la vuelve a subir; en automática, si ni así alcanza, baja un nivel
    ritmoV(t, quieta) {
      const dt = t - (this.tR || t), q = this.dts ||= []; this.tR = t; if (!quieta) this.tMov = t; const qu = t - (this.tMov ?? -1e9) > 260 ? 1 : 0; if (this.quAnt !== qu) { q.length = 0; this.sumaD = 0; this.quAnt = qu; if (this.qu !== qu) this.aplica(qu); return; }
      if (!this.G?.din || dt <= 0 || dt > 1500 || quieta !== !!qu) return; q.push(dt); this.sumaD = (this.sumaD || 0) + dt; if (q.length < 24 && !(this.sumaD > 1100 && q.length > 4)) return;
      const ob = 1000 / (this.G.fps || 60), pq = this.pasoQ, m = [...q].sort((a, b) => a - b)[Math.floor(q.length * .6)], lim = qu ? pq > 25 ? pq * 1.32 : pq * 1.8 : ob * 1.5, ahora = performance.now(), l = FACT.length, n = this.nv; q.length = 0; this.sumaD = 0;
      if (m > lim && ahora - (this.tNivel || 0) > 700) { if (n < l - 1) { if (this.subio && ahora - this.subio < 9000) this.techo[qu] = n + 1; this.nivel(Math.min(l - 1, n + (m > lim * 3 ? 3 : m > lim * 1.8 ? 2 : 1))); } else if (this.modoC === 'auto' && !this.arrastra) this.av.lento?.(); }
      else if (m < (qu && pq > 25 ? 34 : ob * 1.055) && n > this.techo[qu] && ahora - (this.tNivel || 0) > (qu ? 6000 : 2500)) { this.subio = ahora; this.nivel(n - 1); }
    },
    // el plano cercano se aleja con la cámara: así la profundidad tiene más precisión y las sombras de contacto no dejan rayas
    cerca() { const c = this.cam, n = Math.max(.3, Math.min(2, c.position.distanceTo(this.ctl.target) * .05)); if (Math.abs(n / c.near - 1) > .12) { c.near = n; c.updateProjectionMatrix(); } },
    nombreGPU() { try { const gl = this.R.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); return String(x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); } catch { return ''; } },
    // dibuja de verdad una sola vez, en nivel alto, y con eso calcula cómo le iría en los otros: probarlos todos obligaba a preparar los materiales tres veces
    async mideEquipo(dice, tope = 10.5) {
      const gl = this.R.getContext(), px = new Uint8Array(4), gpu = this.nombreGPU(), G0 = this.G, m0 = this.modoC, r = { nivel: 'baja', ms: null, gpu, tab: {} }; if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(gpu)) return r; this.fotando = 1;
      const pesa = n => { const G = PC.calidadDe(n); return (G.res / 100 * dpr()) ** 2 * (1 + (G.aa > 2 ? .25 : 0) + G.luz * .18 + G.som * .06 + G.bri * .12 + G.ao * .28 + G.ref * .75); };
      try { dice?.('alta'); this.ajusta({ ...PC.calidadDe('alta'), det: G0.det }, m0); await this.compila(); await PC.tex.espera?.(5000); await espera(16); const l = [], ti = performance.now(); for (let i = 0; i < 60 && (i < 8 || performance.now() - ti < 450); i++) { const t0 = performance.now(); this.motor.dibuja(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); l.push(performance.now() - t0); if (i === 3 && l[3] > 90) break; } /* la placa arranca con el reloj bajo: cuentan los últimos */ const u = l.slice(Math.min(2, l.length - 1)).slice(-24).sort((a, b) => a - b), ms = u[Math.floor(u.length * .4)], a = pesa('alta'); for (const [n, k] of [['media', 1], ['alta', 1], ['ultra', .8]]) { r.tab[n] = +(ms * (.15 + .85 * pesa(n) / a)).toFixed(2); if (r.tab[n] <= tope * k) { r.nivel = n; r.ms = r.tab[n]; } else break; } } catch { /* sigue con lo que había */ }
      this.fotando = 0; this.ajusta(G0, m0); return r;
    },
    // lo que no se ve en el espejo de la mesa
    fueraEspejo(si) { if (si) { this.ocul = []; const f = o => { if (o && o.visible) { o.visible = false; this.ocul.push(o); } }; f(this.suelo); f(this.marco); for (const p of this.P.values()) { if (p.cat === 'mesa' || p.cat === 'pad') f(p.g); if (p.charco) f(p.charco); } } else for (const o of this.ocul || []) o.visible = true; },
    // foto: con pas > 1 promedia varias pasadas, que dejan los bordes perfectos y las sombras suaves
    async foto(w, h, pas = 1) {
      await this.completa(); const R = this.R, W = this.caja.clientWidth, H = this.caja.clientHeight, m = this.marco, G0 = this.G, m0 = this.modoC, mx = Math.min(1, (R.capabilities.maxTextureSize || 4096) / Math.max(w, h)); w = Math.round(w * mx); h = Math.round(h * mx); this.fotando = 1; this.compu?.foto(true); const sp = this.sol.position.clone(); let fin = null;
      try {
        this.ajusta({ ...PC.calidadDe('ultra'), det: G0.det, aa: pas > 1 ? 0 : 4, ao: this.fino ? 2 : 1 }, m0); R.setPixelRatio(1); R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); if (m) m.visible = false; this.motor.mide(w, h, 1); await this.compila();
        const hal = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
        if (pas > 1) fin = await this.motor.pasadas(pas, i => { this.cam.setViewOffset(w, h, hal(i + 1, 2) - .5, hal(i + 1, 3) - .5, w, h); this.cam.updateProjectionMatrix(); const a = i * 2.399963, q = Math.sqrt((i + .5) / pas) * 1.1; this.sol.position.set(sp.x + Math.cos(a) * q, sp.y + Math.sin(a) * q * .6, sp.z - Math.sin(a) * q * .6); R.shadowMap.needsUpdate = true; }); else this.motor.dibuja();
        return await new Promise(r => R.domElement.toBlob(b => r(b), 'image/png'));
      } finally { this.compu?.foto(false); fin?.(); this.sol.position.copy(sp); if (m) m.visible = true; R.setSize(W, H, false); this.fotando = 0; this.ajusta(G0, m0); this.mide(); R.shadowMap.needsUpdate = true; this.sucio = 6; }
    }
  }));
}
