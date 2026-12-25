// Texturas hechas en el momento: pintura al horno, martillado, inoxidable, galvanizado, óxido, paredes.
{
  const RK = window.RK, T = window.THREE;
  let semilla = 7;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  RK.azar = azar;

  // ruido suave que empalma en los bordes
  const ruido = (n, celdas) => {
    const g = Float32Array.from({ length: celdas * celdas }, azar), o = new Float32Array(n * n), s = x => x * x * (3 - 2 * x);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const fx = x / n * celdas, fy = y / n * celdas, x0 = Math.floor(fx), y0 = Math.floor(fy), u = s(fx - x0), v = s(fy - y0), x1 = (x0 + 1) % celdas, y1 = (y0 + 1) % celdas;
      o[y * n + x] = (g[y0 * celdas + x0] * (1 - u) + g[y0 * celdas + x1] * u) * (1 - v) + (g[y1 * celdas + x0] * (1 - u) + g[y1 * celdas + x1] * u) * v;
    }
    return o;
  };
  const fbm = (n, c, oct = 4) => { const o = new Float32Array(n * n); let a = .5, s = 0; for (let k = 0; k < oct; k++) { const r = ruido(n, Math.min(n, c << k)); for (let i = 0; i < o.length; i++) o[i] += r[i] * a; s += a; a /= 2; } for (let i = 0; i < o.length; i++) o[i] /= s; return o; };
  const celdas = (n, k) => { // distancia a la semilla más cercana, y su número
    const p = Array.from({ length: k }, () => [azar() * n, azar() * n]), d = new Float32Array(n * n), id = new Uint16Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let m = 1e9, q = 0;
      for (let i = 0; i < k; i++) { let dx = Math.abs(p[i][0] - x), dy = Math.abs(p[i][1] - y); if (dx > n / 2) dx = n - dx; if (dy > n / 2) dy = n - dy; const e = dx * dx + dy * dy; if (e < m) { m = e; q = i; } }
      d[y * n + x] = Math.sqrt(m); id[y * n + x] = q;
    }
    return { d, id };
  };
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const aTextura = (c, color) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (color) t.colorSpace = T.SRGBColorSpace; return t; };
  const normal = (h, n, fuerza) => {
    const c = lienzo(n, n), x = c.getContext('2d'), im = x.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = h[j * n + (i + 1) % n] - h[j * n + (i + n - 1) % n], b = h[((j + 1) % n) * n + i] - h[((j + n - 1) % n) * n + i];
      const nx = -a * fuerza, ny = b * fuerza, l = Math.hypot(nx, ny, 1), k = (j * n + i) * 4;
      im.data[k] = (nx / l * .5 + .5) * 255; im.data[k + 1] = (ny / l * .5 + .5) * 255; im.data[k + 2] = (1 / l * .5 + .5) * 255; im.data[k + 3] = 255;
    }
    x.putImageData(im, 0, 0); return aTextura(c);
  };
  const pinta = (n, fn, color) => {
    const c = lienzo(n, n), x = c.getContext('2d'), im = x.createImageData(n, n);
    for (let i = 0; i < n * n; i++) { const [r, g, b] = fn(i, i % n, Math.floor(i / n)); im.data[i * 4] = r; im.data[i * 4 + 1] = g; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = 255; }
    x.putImageData(im, 0, 0); return aTextura(c, color);
  };
  const memo = {};
  const una = (k, f) => memo[k] || (memo[k] = f());

  RK.tex = {
    lienzo, aTextura,
    horno: () => una('horno', () => { const n = 256, a = ruido(n, 128), b = ruido(n, 46); return normal(a.map((v, i) => v * .55 + b[i] * .7), n, 1.5); }),
    martillo: () => una('martillo', () => { const n = 256, { d } = celdas(n, 190); return normal(d.map(v => Math.min(1, v / 12) ** 2), n, 3.2); }),
    cepillo: () => una('cepillo', () => {
      const n = 512, g = new Float32Array(n * n);
      for (let y = 0; y < n; y++) { let v = azar(); const base = azar(); for (let x = 0; x < n; x++) { v += (azar() - .5) * .10; v = Math.max(0, Math.min(1, v)); g[y * n + x] = base * .75 + v * .25; } }
      return { rug: pinta(n, i => { const v = 120 + g[i] * 110; return [v, v, v]; }), nor: normal(g, n, .5) };
    }),
    galva: () => una('galva', () => {
      const n = 256, { id } = celdas(n, 70), t = Array.from({ length: 70 }, azar), r = ruido(n, 64);
      return { col: pinta(n, i => { const v = 196 + t[id[i]] * 40 + r[i] * 10; return [v * .97, v * .99, v]; }, true), rug: pinta(n, i => { const v = 90 + t[id[i]] * 90; return [v, v, v]; }) };
    }),
    oxido: () => una('oxido', () => {
      const n = 512, a = fbm(n, 6, 5), b = fbm(n, 24, 4), p = [[60, 30, 20], [122, 58, 26], [168, 84, 34], [92, 44, 26]];
      return { col: pinta(n, i => { const v = Math.max(0, Math.min(2.999, (a[i] - .28) * 5.2)), k = Math.floor(v), f = v - k, m = .72 + b[i] * .56; return [0, 1, 2].map(c => Math.min(255, (p[k][c] * (1 - f) + p[k + 1][c] * f) * m)); }, true), nor: normal(b.map((v, i) => v * .8 + a[i] * .4), n, 5) };
    }),
    pared: tipo => una('pared' + tipo, () => {
      const n = 512;
      if (tipo === 'ladrillo') {
        const c = lienzo(1024, 1024), h = lienzo(1024, 1024), x = c.getContext('2d'), y = h.getContext('2d'), bw = 1024 / 4, bh = 1024 / 12;
        x.fillStyle = '#b9afa4'; x.fillRect(0, 0, 1024, 1024); y.fillStyle = '#404040'; y.fillRect(0, 0, 1024, 1024);
        for (let j = 0; j < 12; j++) for (let i = -1; i < 5; i++) {
          const px = i * bw + (j % 2 ? bw / 2 : 0) + 6, py = j * bh + 6, k = .82 + azar() * .3, q = i < 0 || i > 3 ? 1 : k;
          x.fillStyle = `rgb(${158 * q},${84 * q},${62 * q})`; x.fillRect(px, py, bw - 12, bh - 12); y.fillStyle = '#c8c8c8'; y.fillRect(px, py, bw - 12, bh - 12);
        }
        const r = fbm(1024, 32, 4), im = x.getImageData(0, 0, 1024, 1024), jm = y.getImageData(0, 0, 1024, 1024), al = new Float32Array(1024 * 1024);
        for (let i = 0; i < r.length; i++) { const m = .74 + r[i] * .52; for (let k = 0; k < 3; k++) im.data[i * 4 + k] *= m; al[i] = jm.data[i * 4] / 255 * 1.1 + r[i] * .5; }
        x.putImageData(im, 0, 0); return { col: aTextura(c, true), nor: normal(al, 1024, 3) };
      }
      const a = fbm(n, tipo === 'concreto' ? 5 : 8, 6), b = ruido(n, 200), pozos = tipo === 'concreto' ? celdas(n, 60).d : null;
      const al = a.map((v, i) => v * (tipo === 'concreto' ? 1.2 : .9) + b[i] * .10 - (pozos && pozos[i] < 2.2 ? .5 : 0));
      return { col: pinta(n, i => { const v = tipo === 'concreto' ? 150 + (a[i] - .5) * 90 - (pozos[i] < 2 ? 45 : 0) : 255 - (1 - a[i]) * 9; return tipo === 'concreto' ? [v, v * .99, v * .965] : [v, v, v]; }, true), nor: normal(al, n, tipo === 'concreto' ? 2.6 : 1.1) };
    }),
    // sombra difusa para apoyar el rack en la pared o en el piso
    sombra: () => una('sombra', () => {
      const c = lienzo(256, 256), x = c.getContext('2d'); x.filter = 'blur(20px)'; x.fillStyle = '#000'; x.fillRect(52, 52, 152, 152);
      if (x.filter !== 'blur(20px)') { x.clearRect(0, 0, 256, 256); const g = x.createRadialGradient(128, 128, 30, 128, 128, 126); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
      return new T.CanvasTexture(c);
    }),
    // calcomanía: dibuja en mm, con el origen arriba a la izquierda
    calco: (w, h, fn, dens = 0) => {
      const e = dens || Math.min(8, Math.max(2.2, 2048 / Math.max(w, h))), c = lienzo(Math.round(w * e), Math.round(h * e)), x = c.getContext('2d');
      x.scale(e, e); fn(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
    }
  };
}
