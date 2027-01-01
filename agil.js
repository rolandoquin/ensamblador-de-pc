// Ritmo de dibujo: mide de verdad cuánto tarda la placa de video y con eso decide cada cuánto dibujar y con qué definición,
// espera a que lo nuevo esté listo sin frenar la página, y gasta menos cuando nadie mira o la laptop está a batería.
{
  const PC = window.PC, T = window.THREE, E = PC.Escena.prototype, FACT = [1, .84, .7, .58, .48, .4], PESA = (ms, n0, k) => ms * (.12 + .88 * (FACT[k] / FACT[n0]) ** 2), BASES = [240, 165, 144, 120, 100, 90, 75, 60, 50, 48, 30].map(v => 1000 / v);

  // ---------- batería y ventana sin uso
  const ESTADO = PC.estado = { bat: false, foco: true };
  addEventListener('focus', () => { ESTADO.foco = true; if (PC.escena) PC.escena.sucio = Math.max(PC.escena.sucio, 1); }); addEventListener('blur', () => { ESTADO.foco = false; }); addEventListener('pointermove', () => { ESTADO.foco = true; }, { passive: true });
  try { navigator.getBattery?.().then(b => { const f = () => { ESTADO.bat = !b.charging && b.level < 1; }; f(); b.addEventListener('chargingchange', f); }).catch(() => { }); } catch { /* no se puede saber */ }

  // ---------- los programas de la placa de video cuestan mucho de preparar: una vez hechos quedan guardados, aunque se saque la pieza que los usaba
  PC.guardaProgramas = R => { const l = R.info.programs; l.push = function (p) { p.usedTimes++; if (this.length > 150) for (const q of [...this]) if (q.usedTimes === 1) { const i = this.indexOf(q); this[i] = this[this.length - 1]; this.pop(); q.destroy(); } return Array.prototype.push.call(this, p); }; };
  // de cada material propio queda uno vivo, así el siguiente igual encuentra su programa hecho
  { const visto = new Set(), P = T.ShaderMaterial.prototype, suelta = P.dispose; P.dispose = function () { const k = this.vertexShader + this.fragmentShader; if (!visto.has(k)) { visto.add(k); this.uniforms = {}; return; } suelta.call(this); }; }

  // ---------- qué placa se está usando
  PC.placaDe = s => { const t = String(s || ''), m = /ANGLE \((?:[^,]+, )?(.+)$/.exec(t), n = (m ? m[1] : t).replace(/ ?(Direct3D|OpenGL|vs_|\(0x|D3D1|Vulkan).*$/, '').replace(/[,)\s]+$/, '').replace(/\(TM\)|\(R\)/gi, '').replace(/^ANGLE Metal Renderer: |, Unspecified Version/g, '').replace(/ +/g, ' ').trim(); const inte = /Intel.*(UHD|HD Graphics|Iris|Graphics)/i.test(n) && !/Arc.*[AB]\d{3}/i.test(n) || /Radeon( Vega \d+| \d{3}M)? Graphics$|Radeon Graphics|Radeon \d{3}M\b|Vega \d+ (Mobile )?Graphics/i.test(n) && !/RX/i.test(n); return { nombre: n || (t ? 'El procesador' : ''), integrada: inte, programa: /swiftshader|llvmpipe|softpipe|basic render|software/i.test(t) }; };

  Object.defineProperties(E, Object.getOwnPropertyDescriptors({
    // primer cuadro, todavía tapado por el cartel de carga: así lo que falta preparar no se nota
    estrena() { this.cargando = 0; this.fotando = 0; try { this.R.shadowMap.needsUpdate = true; if (this.t) { this.cam.updateMatrixWorld(); this.motor.dibuja(); } } catch (e) { console.error(e); } this.revisa(); this.sucio = 6; },
    // ---------- esperar sin frenar
    // manda a preparar los programas de un grupo y devuelve cómo preguntar cuántos faltan. Primero se fija si la placa ya recibió el pedido: preguntarle antes la dejaba trabada
    encola(g, efectos) {
      const R = this.R, gl = R.getContext(), P = R.properties, ult = () => R.info.programs.reduce((a, p) => Math.max(a, p.id), -1), u0 = ult(), m = []; let fe = null;
      try { R.setRenderTarget(this.motor.A || null); m.push(...(g === this.s ? R.compile(g, this.cam) : R.compile(g, this.cam, this.s))); if (efectos) { const M = this.motor; for (const [x, rt] of M.pases()) { M.tri.material = x; R.setRenderTarget(rt); R.compile(M.tri, M.cq); m.push(x); } } } catch { /* se arma al dibujar */ } finally { R.setRenderTarget(null); }
      if (ult() > u0) try { fe = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); } catch { fe = null; }
      return { n: m.length, faltan: () => { if (fe) { if (gl.clientWaitSync(fe, 0, 0) === gl.TIMEOUT_EXPIRED) return m.length; gl.deleteSync(fe); fe = null; } let f = 0; for (const x of m) if (P.get(x).currentProgram?.isReady?.() === false) f++; return f; } };
    },
    // deja quieta la última imagen hasta que lo nuevo esté listo; los botones y los paneles siguen andando. otro: cambió el cuarto o la mesa, hay materiales por preparar
    alista(otro, ms = 5000) {
      if (this.cargando || this.fotando || this.sinVista || this.quieto) return; const q = otro ? this.encola(this.s) : null, t = performance.now(); this.frena = { t: t + ms, t0: t, l: null, ya: () => !PC.tex.faltan() && !this.giEsp && !q?.faltan() };
    },
    // imágenes que la placa de video todavía no tiene
    porSubir() { const l = new Set(), P = this.R.properties, mira = t => { if (t?.isTexture && !t.isRenderTargetTexture && t.version > 0 && t.image && P.get(t).__version !== t.version) l.add(t); }; this.s.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) { mira(m.map); mira(m.normalMap); mira(m.emissiveMap); } }); mira(PC.VI?.viT.value); return [...l]; },
    get frenada() {
      const f = this.frena; if (!f) return false; const t = performance.now(); if (t < f.t && !this.fotando) { if (!f.ya()) return true; f.l ||= this.porSubir(); while (f.l.length && performance.now() - t < 5) this.R.initTexture(f.l.pop()); if (f.l.length) return true; } // las imágenes se mandan de a poco, no todas en el mismo cuadro
      this.frena = null; for (const a of this.anim) a.t0 += t - Math.max(a.t0, f.t0); /* los movimientos de cámara siguen desde donde quedaron */ this.sucio = Math.max(this.sucio, 6); this.movio = true; this.R.shadowMap.needsUpdate = true; return false;
    },
    // para fotos, videos y modelos: espera todo lo que falta, también lo que muestra el monitor
    async completa() { await PC.tex.espera(); if (this.tPan) this.pantallas(this.S, 1); },
    // las imágenes de cuartos y mesas anteriores dejan la placa de video. Si hay muchas se hace enseguida; si no, cuando la persona se queda quieta
    ordena() { clearTimeout(this.tOrd); this.tOrd = setTimeout(() => { if (this.frena || this.pend || this.real || this.fotando || this.exporta || PC.tex.faltan()) return this.ordena(); const u = new Set([PC.VI?.viT.value]); this.s.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) { if (m.map) u.add(m.map); if (m.normalMap) u.add(m.normalMap); } }); PC.tex.ordena(u); }, PC.tex.vivas() > 14 ? 60 : 4000); },

    // ---------- cuánto tarda la placa en cada cuadro
    get reloj() { if (this.rl !== undefined) return this.rl; const gl = this.R.getContext(), x = gl.getExtension('EXT_disjoint_timer_query_webgl2'); return this.rl = x ? { gl, x, l: [], libres: [] } : null; },
    marcaIni() { const r = this.reloj; if (!r || r.l.length > 3 || (this.nMed = (this.nMed || 0) + 1) % (this.nGms > 24 ? 6 : 2)) return null; const q = r.libres.pop() || r.gl.createQuery(); try { r.gl.beginQuery(r.x.TIME_ELAPSED_EXT, q); } catch { return null; } return q; },
    marcaFin(q) { const r = this.reloj; r.gl.endQuery(r.x.TIME_ELAPSED_EXT); r.l.push({ q, qu: this.qu ? 1 : 0, nv: this.nv, pr: this.R.getPixelRatio() }); },
    leeMarcas() {
      const r = this.reloj; if (!r) return; const gl = r.gl, mal = r.l.length && gl.getParameter(r.x.GPU_DISJOINT_EXT); while (r.l.length) { const c = r.l[0]; if (!mal && !gl.getQueryParameter(c.q, gl.QUERY_RESULT_AVAILABLE)) break; r.l.shift(); if (!mal && c.pr === this.R.getPixelRatio()) { const v = gl.getQueryParameter(c.q, gl.QUERY_RESULT) / 1e6; if (v > 0 && v < 2000) this.anota(c.qu, c.nv, v); } r.libres.push(c.q); }
    },

    // guarda lo que tardó, por estado (0 en movimiento, 1 quieta) y también por definición
    anota(qu, nv, v) { const G = this.gms ||= [0, 0], L = (this.porDef ||= [[], []])[qu], a = G[qu], b = L[nv]; G[qu] = !a || v > a * 4 ? v : a + (v - a) * .12; L[nv] = !b || v > b * 4 ? v : b + (v - b) * .12; this.nGms = (this.nGms || 0) + 1; },

    // ---------- cada cuánto se dibuja: siempre un divisor exacto de lo que refresca la pantalla, para que el giro sea parejo
    get pasoQ() { const f = this.G?.fps, b = f === 30 ? 33.3 : this.fino || !f ? 20 : 33.3; return this.fino && (!ESTADO.foco || ESTADO.bat || this.compu?.usa) ? Math.max(b, 33.3) : b; },
    // cuadros por segundo que se buscan como mucho en movimiento
    get topeF() { const f = this.G?.fps; return ESTADO.bat && !(f && f < 60) ? 60 : f; },
    // con un video o una página a pantalla completa, la imagen 3D no se ve
    get tapada() { return !!this.compu?.capa?.classList.contains('toda'); },
    toca(t, quieta) {
      if (this.tapada) return false;
      const h = this.hz ||= { l: [], ms: 1000 / 60 }, d = t - (this.tRaf || t); this.tRaf = t; if (d > 3 && d < 45) { h.l.push(d); if (h.l.length > 59) { const v = h.l.sort((a, b) => a - b)[8]; h.l = []; h.ms = BASES.find(b => Math.abs(b / v - 1) < .06) || Math.max(3.4, v); } }
      const q = quieta ? 1 : 0, f = this.topeF, ob = q ? this.pasoQ : f ? 1000 / f : h.ms, n = Math.max(1, Math.floor(ob / h.ms + .12), this.div?.[q] || 1); return t - (this.ur || 0) >= (n - .4) * h.ms;
    },
    // con lo que tarda la placa (ms, a la definición n0) elige cada cuántos refrescos dibujar y con qué definición: primero que se mueva fluido, después que se vea nítido
    elige(qu, ms, n0) {
      const h = this.hz?.ms || 16.7, f = this.topeF, piso = qu ? this.pasoQ : Math.max(h, f ? 1000 / f : 0), cpu = Math.min(14, this.costo || 0), b = Math.max(1, Math.floor(piso / h + .12)), tope = Math.max(b, Math.floor(34 / h)), L = this.porDef?.[qu] || [], din = this.G.din, n1 = this.div?.[qu] || 1; let me = null;
      for (let n = b; n <= tope; n++) for (let k = din ? 0 : n0; k < (din ? FACT.length : n0 + 1); k++) {
        const cu = n * h, ya = n === n1 && k === n0, p = k === n0 ? ms : L[k] && L[n0] ? ms * L[k] / L[n0] : PESA(ms, n0, k); if (n < (qu ? 1 : this.minimo(b)) || Math.max(p, cpu) > Math.min(cu * .88, cu - 1.5) * (ya ? 1.07 : 1)) continue;
        const v = (qu ? (b * h / cu) ** .35 * FACT[k] : (h / cu) ** .35 * FACT[k] ** .8 * (cu > 17.5 ? .6 : 1)) * (ya ? 1.07 : 1); if (!me || v > me.v) me = { n, k, v };
      }
      return me || { n: din ? qu ? b : Math.max(b, Math.min(tope, Math.ceil(17 / h))) : tope, k: din ? FACT.length - 1 : n0, poco: 1 };
    },
    // cómo fue el último giro: cuadros por segundo y cuántos llegaron tarde. Sale en el panel Gráficos
    anotaGiro(dt, quieta) { const m = this.mv ||= { n: 0, s: 0, l: [] }; if (!quieta && dt > 0 && dt < 400) { m.n++; m.s += dt; if (m.l.length < 2000) m.l.push(dt); return; } if (!quieta || m.n < 1) return; if (m.n > 40) { const l = m.l.sort((x, y) => x - y), me = l[l.length >> 1]; this.giro = { fps: Math.round(m.n / m.s * 1000), tarde: Math.round(l.filter(x => x > me * 1.45).length / l.length * 100), peor: Math.round(l[Math.floor(l.length * .99)]) }; } this.mv = null; },
    // si hace poco se saltearon cuadros con un ritmo, por un rato no se lo vuelve a usar
    minimo(b) { const v = this.veto; return v && performance.now() < v.t ? Math.max(b, v.n) : b; },
    // mira los cuadros que llegan de verdad mientras se mueve: si se saltea más de uno de cada nueve, baja a un ritmo que queda parejo
    vigila(dt) {
      const D = this.div, h = this.hz?.ms || 16.7, l = this.dv ||= []; if (dt <= 0 || dt > 300) return; l.push(dt); if (l.length < 36) return; const mal = l.filter(x => x > D[0] * h * 1.45).length; l.length = 0;
      if (mal > 4 && (D[0] + 1) * h < 35) { D[0]++; this.tan = null; this.eVeto = Math.min(600000, (this.eVeto || 20000) * 2); this.veto = { n: D[0], t: performance.now() + this.eVeto }; this.tNivel = performance.now(); }
    },
    // la definición es la misma quieta y en movimiento, y no se cambia mientras la persona gira: rehacer las imágenes en ese momento se siente como un tirón.
    // Sin el dato de la placa se guía por los cuadros que llegan (ritmoV)
    ritmo(t, quieta) {
      this.anotaGiro(t - (this.tR || t), quieta); this.leeMarcas(); const D = this.div ||= [1, 1]; if (!this.reloj || !(this.nGms > 12)) { this.ritmoN(t, quieta); return this.ritmoV(t, quieta); }
      const dt = t - (this.tR || t), ahora = performance.now(), g = this.gms, k0 = this.nq[0]; this.tR = t; if (!quieta) this.tMov = t; const qu = t - (this.tMov ?? -1e9) > 260 ? 1 : 0, pon = k => { for (const q of [0, 1]) if (g[q]) g[q] = PESA(g[q], k0, k); this.nq = [k, k]; this.kPend = null; this.tNivel = ahora; this.aplica(qu); };
      if (this.qu !== qu) { this.qu = qu; this.iniMov = ahora; this.dv = null; if (this.tan) { D[0] = this.tan.n; this.tan = null; } if (!qu && !this.yaMovio) { this.yaMovio = 1; const din = this.G.din; this.G.din = 0; D[0] = this.elige(0, Math.min(g[1] || 99, this.pleno || 99) || 5, k0).n; this.G.din = din; } return; } // la primera vez arranca con lo que dio la prueba del equipo, hecha a toda máquina
      if (!qu && !this.tan && ahora - this.iniMov > 600) this.vigila(dt); if (quieta !== !!qu || dt > 1500 || !g[qu]) return;
      if (qu && this.kPend != null && ahora - this.iniMov > 700) return pon(this.kPend);
      if (ahora - (this.tNivel || 0) < 600 || ahora - (this.iniMov || 0) < 650) return; const h = this.hz?.ms || 16.7, m = this.elige(qu, g[qu], k0);
      if (qu) { const q = this.G.din, f = Math.ceil(g[1] * 1.14 / h); D[1] = Math.max(1, Math.min(Math.floor(40 / h) || 1, Math.max(Math.floor(this.pasoQ / h + .12), f))); void q; return; }
      if (m.poco && this.G.din && k0 >= FACT.length - 1 && g[0] > 26 && this.modoC === 'auto' && !this.arrastra) { this.tNivel = ahora; this.gms = this.porDef = null; this.nGms = 0; this.av.lento?.(); return; }
      // con poco trabajo la placa baja su velocidad y parece más lenta de lo que es: cada tanto prueba un paso más rápido y mira si llega. Si no llega, espera el doble para volver a probar
      const X = this.tan, piso = Math.max(1, Math.floor((this.topeF ? 1000 / this.topeF : h) / h + .12)); if (X) { if (ahora - X.t < 650) return; this.tan = null; this.uTan = ahora; if (g[0] > Math.min(D[0] * h * .94, D[0] * h - 1)) { D[0] = X.n; this.eTan = Math.min(240000, (this.eTan || 6000) * 2); this.tNivel = ahora; return; } this.eTan = 0; }
      else if (D[0] > this.minimo(piso) && ahora - this.iniMov > 900 && ahora - (this.uTan || -1e9) > (this.eTan || 0) && g[0] < (D[0] - 1) * h * 2.2 && (this.costo || 0) < (D[0] - 1) * h * .8) { this.tan = { t: ahora, n: D[0] }; D[0]--; return; }
      if (m.k > k0 && (m.poco || g[0] > 34)) return pon(m.k); // no llega de ninguna manera: ahí sí conviene bajar ya
      this.kPend = this.G.din && m.k !== k0 ? m.k : null; if (m.k === k0) D[0] = m.n;
    },
    // navegador que no dice cuánto tarda la placa: si con todos los refrescos se saltea cuadros, baja a la mitad, que queda parejo. Cada tanto prueba si ya puede más
    ritmoN(t, quieta) {
      const D = this.div, dt = t - (this.tR || t), l = this.dn ||= [], h = this.hz?.ms || 16.7, f = this.topeF; if (quieta || dt <= 0 || dt > 400) { l.length = 0; return; } l.push(dt); if (l.length < 40) return;
      const b = Math.max(1, Math.floor((f ? 1000 / f : h) / h + .12)), n = Math.max(b, D[0]), mal = l.filter(x => x > n * h * 1.45).length; l.length = 0;
      this.malos = mal > 2 ? (this.malos || 0) + 1 : 0; if ((mal > 5 || this.malos > 2) && (n + 1) * h < 24) { this.malos = 0; D[0] = n + 1; if (this.tDiv && t - this.tDiv < 4000) this.eDiv = Math.min(240000, (this.eDiv || 20000) * 2); this.tDiv = t; } else if (n > b && !mal && t - (this.tDiv || 0) > (this.eDiv || 20000)) { D[0] = n - 1; this.tDiv = t; }
    }
  }));
}
