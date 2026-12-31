// Realidad aumentada para iPhone y iPad: arma un archivo USDZ a tamaño real con la PC, o con todo el escritorio, para apoyarlo en una mesa de verdad.
{
  const PC = window.PC, T = window.THREE, P = PC.Escena.prototype, by = v => Math.max(0, Math.min(255, Math.round(v * 255))), n4 = v => { const s = (Math.round(v * 1e4) / 1e4).toString(); return s === '-0' ? '0' : s; }, n3 = v => { const s = (Math.round(v * 1e3) / 1e3).toString(); return s === '-0' ? '0' : s; };
  // el celular de Apple puede abrir estos archivos con la cámara
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1; PC.raPuede = () => { if (!ios) return false; const a = document.createElement('a'); return !!a.relList?.supports?.('ar') || /CriOS|EdgiOS|FxiOS|GSA/.test(ua); };

  // ---------- zip sin comprimir, con cada archivo alineado a 64 bytes como pide el formato
  const TAB = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1; t[i] = c >>> 0; } return t; })(), crc = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = TAB[(c ^ b[i]) & 255] ^ c >>> 8; return (c ^ 0xFFFFFFFF) >>> 0; };
  const zip = l => {
    const en = new TextEncoder(), pa = [], ce = []; let off = 0; for (const [nom, da] of l) { const nb = en.encode(nom), c = crc(da), rel = (64 - (off + 30 + nb.length + 4) % 64) % 64, ex = 4 + rel, h = new Uint8Array(30 + nb.length + ex), v = new DataView(h.buffer); v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(12, 33, true); v.setUint32(14, c, true); v.setUint32(18, da.length, true); v.setUint32(22, da.length, true); v.setUint16(26, nb.length, true); v.setUint16(28, ex, true); h.set(nb, 30); v.setUint16(30 + nb.length, 0x1986, true); v.setUint16(32 + nb.length, rel, true);
      const d = new Uint8Array(46 + nb.length), w = new DataView(d.buffer); w.setUint32(0, 0x02014b50, true); w.setUint16(4, 20, true); w.setUint16(6, 20, true); w.setUint16(14, 33, true); w.setUint32(16, c, true); w.setUint32(20, da.length, true); w.setUint32(24, da.length, true); w.setUint16(28, nb.length, true); w.setUint32(42, off, true); d.set(nb, 46); ce.push(d); pa.push(h, da); off += h.length + da.length; }
    const t = ce.reduce((a, q) => a + q.length, 0), f = new Uint8Array(22), v = new DataView(f.buffer); v.setUint32(0, 0x06054b50, true); v.setUint16(8, l.length, true); v.setUint16(10, l.length, true); v.setUint32(12, t, true); v.setUint32(16, off, true); return new Blob([...pa, ...ce, f], { type: 'model/vnd.usdz+zip' });
  };

  // ---------- textos del formato
  const MAT = (i, o) => { // o: textura, tinte, rugosidad, metal, opacidad, corte, brillo
    const r = `/Materials/M${i}`, tx = (n, f, e, sc, li) => `
      def Shader "${n}" {
        uniform token info:id = "UsdUVTexture"
        asset inputs:file = @${f}@
        float2 inputs:st.connect = <${r}/st.outputs:result>
        token inputs:sourceColorSpace = "${li ? 'raw' : 'sRGB'}"
        token inputs:wrapS = "repeat"
        token inputs:wrapT = "repeat"${sc ? `\n        float4 inputs:scale = (${sc.map(n4).join(', ')}, 1)` : ''}
        ${e}
      }`;
    let s = `
    def Material "M${i}" {
      token outputs:surface.connect = <${r}/S.outputs:surface>
      def Shader "S" {
        uniform token info:id = "UsdPreviewSurface"
        int inputs:useSpecularWorkflow = 0
        ${o.col ? `color3f inputs:diffuseColor.connect = <${r}/C.outputs:rgb>` : `color3f inputs:diffuseColor = (${(o.tinte || [0, 0, 0]).map(n4).join(', ')})`}
        ${o.orm ? `float inputs:roughness.connect = <${r}/R.outputs:g>\n        float inputs:metallic.connect = <${r}/R.outputs:b>` : `float inputs:roughness = ${n3(o.rug ?? .5)}\n        float inputs:metallic = ${n3(o.met ?? 0)}`}
        ${o.emi ? `color3f inputs:emissiveColor.connect = <${r}/E.outputs:rgb>` : 'color3f inputs:emissiveColor = (0, 0, 0)'}
        ${o.alfa ? `float inputs:opacity.connect = <${r}/C.outputs:a>` : `float inputs:opacity = ${n3(o.op ?? 1)}`}
        float inputs:opacityThreshold = ${o.corte || 0}
        float inputs:clearcoat = 0
        token outputs:surface
      }`; if (o.col || o.orm || o.emi) s += `
      def Shader "st" {
        uniform token info:id = "UsdPrimvarReader_float2"
        string inputs:varname = "st"
        float2 outputs:result
      }`; if (o.col) s += tx('C', o.col, 'float3 outputs:rgb\n        float outputs:a', o.tinte); if (o.orm) s += tx('R', o.orm, 'float outputs:g\n        float outputs:b', null, 1); if (o.emi) s += tx('E', o.emi, 'float3 outputs:rgb'); return s + '\n    }';
  };
  // las posiciones y direcciones se guardan como enteros (centésimos), así los números salen cortos y los vértices repetidos se escriben una sola vez
  const junta = (a, k, d) => { const l = []; for (let i = 0; i < a.length; i += k) { let s = '' + a[i] / d; for (let j = 1; j < k; j++) s += ', ' + a[i + j] / d; l.push('(' + s + ')'); } return l.join(', '); };
  const mat4 = m => { const e = m.elements, f = i => '(' + [0, 1, 2, 3].map(j => +e[i * 4 + j].toFixed(9)).join(', ') + ')'; return `( ${[0, 1, 2, 3].map(f).join(', ')} )`; };
  const png = (c, t = 'image/png') => new Promise((r, n) => c.toBlob(b => b ? b.arrayBuffer().then(x => r(new Uint8Array(x))) : n(new Error('No se pudo guardar una imagen')), t, .9));

  // todas las imágenes que usan los materiales de un grupo
  PC.imagenes = g => { const l = new Set(); g.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) for (const t of [m.map, m.normalMap, m.emissiveMap]) if (t) l.add(t); }); return l; };
  Object.assign(P, {
    // todo: false solo la PC; true también monitores, teclado, mouse y lo demás que está sobre la mesa
    async usdz(todo, avisa) { this.exporta = 1; let suelta; try { await this.completa(); suelta = await PC.tex.trae?.(PC.imagenes(this.raiz)); return await this.usdzHace(todo, avisa); } finally { suelta?.(); this.exporta = 0; this.sucio = 4; } },
    async usdzHace(todo, avisa) {
      const aire = () => new Promise(r => setTimeout(r)), Cu = new Map(), pal = new Map(), tex = new Map(); this.raiz.updateMatrixWorld(true); const base = todo ? this.raiz : this.caso, inv = base.matrixWorld.clone().invert(), g0 = this.medGab, giro = new T.Matrix4(); if (!todo) giro.makeRotationY(.42).multiply(new T.Matrix4().makeTranslation(-g0[0] / 2, 0, -g0[1] / 2)); else { const z = this.mesaT; giro.makeTranslation(-(z.x0 + z.x1) / 2, 0, 0); }
      const cubo = (k, m) => { let c = Cu.get(k); if (!c) Cu.set(k, c = { m, p: [], n: [], u: [], i: [], v: new Map() }); return c; }, celda = (r, g, b, ru, me, er, eg, eb) => { const q = v => Math.round(v / 5) * 5, k = [q(r), q(g), q(b), Math.round(ru * 10), Math.round(me * 4), q(er), q(eg), q(eb)].join(); let i = pal.get(k); if (i === undefined) { if (pal.size >= LA * LA) return 0; pal.set(k, i = pal.size); } return i; }, LA = 50, SIN = LA * LA, uv = i => [Math.round(((i % LA) + .5) / LA * 1e4), Math.round((1 - (Math.floor(i / LA) + .5) / LA) * 1e4)];
      const imagen = t => { if (!t?.image || !(t.image.width || t.image.videoWidth)) return null; let q = tex.get(t); if (!q) tex.set(t, q = { id: tex.size, t }); return q; }, ms = [], L2 = new T.Matrix4(), nm = new T.Matrix3(), v = new T.Vector3();
      for (const p of this.P.values()) { if (!p.g.visible || p.silla || (todo ? p.cat === 'mesa' : p.mesa)) continue; if (p.mesa && (p.cat === 'ado')) { const d = this.S.deco.find(q => 'ado:' + q.i === p.k); if (!d || d.e === 's' || d.e === 'p') continue; } p.g.traverseVisible(o => { if (o.isMesh) ms.push(o); }); }
      let hechos = 0; for (const o of ms) {
        const m = Array.isArray(o.material) ? o.material[0] : o.material, g = o.geometry, A = g.attributes, pos = A.position; if (!pos || pos.isInterleavedBufferAttribute || m.isShaderMaterial || m.blending === T.AdditiveBlending || o.renderOrder === 8 || o.renderOrder === 7 || m.visible === false) continue; const n = g.index ? g.index.count : pos.count, I = g.index?.array, ma = m.map && imagen(m.map), em = !ma && m.emissiveMap && imagen(m.emissiveMap), vid = m.blending === T.MultiplyBlending || o.userData.vidrio, c = m.color || new T.Color(1, 1, 1), hx = c.getHex(), rgb = m.userData.rgb && A.fase, col = m.vertexColors ? A.color : null, pb = m.vertexColors ? A.pb : null, op = m.transparent && !ma ? m.opacity : 1;
        const tipo = vid ? 'v' : ma ? 't' + ma.id + '|' + hx + '|' + (m.transparent ? 1 : 0) + '|' + (m.emissiveMap === m.map && m.emissiveIntensity > 0 ? 1 : 0) : em ? 'e' + em.id : op < .97 ? 'o' + hx + '|' + op.toFixed(1) : 'p', C = cubo(tipo, vid ? { tinte: [.10, .11, .12], rug: .04, op: .16 } : ma ? { ima: ma, tinte: [c.r, c.g, c.b], rug: m.roughness ?? .5, met: m.metalness ?? 0, alfa: m.transparent, corte: m.transparent && m.userData.tile ? .45 : m.transparent ? .02 : 0, brilla: m.emissiveMap === m.map && m.emissiveIntensity > 0 } : em ? { pant: em } : op < .97 ? { tinte: [c.r, c.g, c.b], rug: m.roughness ?? .4, met: 0, op } : { paleta: 1 }); void ma;
        const rx = (m.map || m.emissiveMap)?.repeat?.x ?? 1, ry = (m.map || m.emissiveMap)?.repeat?.y ?? 1, ox = (m.map || m.emissiveMap)?.offset?.x ?? 0, oy = (m.map || m.emissiveMap)?.offset?.y ?? 0, em3 = !rgb && m.emissive && m.emissiveIntensity > 0 && !m.emissiveMap ? [m.emissive.r, m.emissive.g, m.emissive.b].map(q => Math.min(1, q * Math.min(1.4, m.emissiveIntensity))) : [0, 0, 0], sr = q => q <= .0031308 ? q * 12.92 : 1.055 * q ** (1 / 2.4) - .055, k = o.isInstancedMesh ? o.count : 1;
        for (let z = 0; z < k; z++) { L2.multiplyMatrices(inv, o.matrixWorld); if (o.isInstancedMesh) { const q = new T.Matrix4(); o.getMatrixAt(z, q); L2.multiply(q); } nm.getNormalMatrix(L2); const vuelta = L2.determinant() < 0, ve = new Map(); let ub = null, ul = -1;
          const pone = (i, ce) => { const key = i * (SIN + 1) + ce; let q = ve.get(key); if (q !== undefined) return q; v.fromBufferAttribute(pos, i).applyMatrix4(L2); const x = Math.round(v.x * 100), y = Math.round(v.y * 100), zz = Math.round(v.z * 100); if (A.normal) v.fromBufferAttribute(A.normal, i).applyMatrix3(nm).normalize(); else v.set(0, 1, 0); const a = Math.round(v.x * 100), b = Math.round(v.y * 100), c = Math.round(v.z * 100), s = ce < SIN ? ub[0] : A.uv ? Math.round((A.uv.getX(i) * rx + ox) * 1e4) : 0, w = ce < SIN ? ub[1] : A.uv ? Math.round((A.uv.getY(i) * ry + oy) * 1e4) : 0, ig = x + ' ' + y + ' ' + zz + ' ' + (a * 40401 + b * 201 + c) + ' ' + s + ' ' + w; q = C.v.get(ig); if (q === undefined) { C.v.set(ig, q = C.p.length / 3); C.p.push(x, y, zz); C.n.push(a, b, c); C.u.push(s, w); } ve.set(key, q); return q; };
          for (let t = 0; t < n; t += 3) { let a = I ? I[t] : t, b = I ? I[t + 1] : t + 1, d = I ? I[t + 2] : t + 2; if (vuelta) [b, d] = [d, b]; let ce = SIN; if (tipo === 'p') { let r = hx >> 16, gg = hx >> 8 & 255, bb = hx & 255, ru = m.roughness ?? .5, me = m.metalness ?? 0, e = em3; if (col) { const w = col.array, j = a * col.itemSize; r = w[j]; gg = w[j + 1]; bb = w[j + 2]; } if (pb) { const w = pb.array, j = a * 4; ru = w[j] / 255; me = w[j + 1] / 255; } if (rgb) { const q = PC.colorLuz(Math.round(A.fase.array[a] * 40) / 40), mx = Math.max(q.r, q.g, q.b, .001); e = this.on > .3 ? [q.r / mx, q.g / mx, q.b / mx] : [0, 0, 0]; r = gg = bb = 30; } ce = celda(r, gg, bb, ru, me, by(sr(e[0])), by(sr(e[1])), by(sr(e[2]))); if (ce !== ul) { ul = ce; ub = uv(ce); } } const q1 = pone(a, ce), q2 = pone(b, ce), q3 = pone(d, ce); if (q1 !== q2 && q2 !== q3 && q1 !== q3) C.i.push(q1, q2, q3); }
        }
        if (!(++hechos % 24)) { avisa?.(.6 * hechos / ms.length); await aire(); }
      }
      // paleta de colores: cada celda es un color con su rugosidad, su metal y su brillo
      const PX = 8, cv = () => PC.tex.lienzo(LA * PX, LA * PX), a1 = cv(), a2 = cv(), a3 = cv(), x1 = a1.getContext('2d'), x2 = a2.getContext('2d'), x3 = a3.getContext('2d'); for (const x of [x1, x3]) { x.fillStyle = '#000'; x.fillRect(0, 0, LA * PX, LA * PX); } x2.fillStyle = '#ff8000'; x2.fillRect(0, 0, LA * PX, LA * PX); for (const [k, i] of pal) { const q = k.split(',').map(Number), X = (i % LA) * PX, Y = Math.floor(i / LA) * PX; x1.fillStyle = `rgb(${q[0]},${q[1]},${q[2]})`; x1.fillRect(X, Y, PX, PX); x2.fillStyle = `rgb(255,${Math.round(q[3] * 25.5)},${Math.round(q[4] * 63.75)})`; x2.fillRect(X, Y, PX, PX); x3.fillStyle = `rgb(${q[5]},${q[6]},${q[7]})`; x3.fillRect(X, Y, PX, PX); }
      const ar = [], im = {}, usan = [...Cu.values()].filter(c => c.i.length), hojas = [...tex.values()].filter(q => usan.some(c => c.m.ima?.id === q.id || c.m.pant?.id === q.id)); ar.push(['t/color.png', await png(a1)], ['t/orm.png', await png(a2)], ['t/luz.png', await png(a3)]);
      const hoja = async ({ id, t }) => { const w = t.image.videoWidth || t.image.width, h = t.image.videoHeight || t.image.height, f = Math.min(1, 1024 / Math.max(w, h)), c = PC.tex.lienzo(Math.max(2, Math.round(w * f)), Math.max(2, Math.round(h * f))), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; if (t.flipY === false) { x.translate(0, c.height); x.scale(1, -1); } try { x.drawImage(t.image, 0, 0, c.width, c.height); } catch { /* imagen que no se puede leer */ } const alfa = usan.some(q => q.m.ima?.id === id && q.m.alfa), n = im[id] = `t/i${id}.${alfa ? 'png' : 'jpg'}`; return [n, await png(c, alfa ? 'image/png' : 'image/jpeg')]; };
      for (let i = 0; i < hojas.length; i += 6) { ar.push(...await Promise.all(hojas.slice(i, i + 6).map(hoja))); avisa?.(.6 + .2 * Math.min(1, (i + 6) / hojas.length)); }
      const me = [], mt = []; let j = 0, tri = 0; for (const C of Cu.values()) { if (!C.i.length) continue; const m = C.m, o = m.paleta ? { col: 't/color.png', orm: 't/orm.png', emi: 't/luz.png' } : m.pant ? { tinte: [.01, .01, .01], rug: .2, emi: im[m.pant.id] } : m.ima ? { ...m, col: im[m.ima.id], emi: m.brilla ? im[m.ima.id] : null } : m; tri += C.i.length / 3; mt.push(MAT(j, o));
        me.push(`
      def Mesh "P${j}" (
        prepend apiSchemas = ["MaterialBindingAPI"]
      ) {
        uniform bool doubleSided = 1
        int[] faceVertexCounts = [${'3, '.repeat(C.i.length / 3 - 1)}3]
        int[] faceVertexIndices = [${C.i.join(', ')}]
        rel material:binding = </Materials/M${j}>
        normal3f[] normals = [${junta(C.n, 3, 100)}] (
          interpolation = "vertex"
        )
        point3f[] points = [${junta(C.p, 3, 100)}]
        texCoord2f[] primvars:st = [${junta(C.u, 2, 1e4)}] (
          interpolation = "vertex"
        )
        uniform token subdivisionScheme = "none"
      }`); j++; avisa?.(.8 + .18 * j / Cu.size); await aire(); }
      giro.premultiply(new T.Matrix4().makeScale(.001, .001, .001)); const usda = `#usda 1.0
(
  customLayerData = {
    string creator = "Ensamblador de PC"
  }
  defaultPrim = "Root"
  metersPerUnit = 1
  upAxis = "Y"
)

def Xform "Root" (
  assetInfo = {
    string name = "Mi PC"
  }
  kind = "component"
) {
  def Scope "Scenes" (
    kind = "sceneLibrary"
  ) {
    def Xform "Scene" (
      customData = {
        bool preliminary_collidesWithEnvironment = 0
        string sceneName = "Scene"
      }
      sceneName = "Scene"
    ) {
      matrix4d xformOp:transform = ${mat4(giro)}
      uniform token[] xformOpOrder = ["xformOp:transform"]
      token preliminary:anchoring:type = "plane"
      token preliminary:planeAnchoring:alignment = "horizontal"
${me.join('\n')}
    }
  }
}

def Scope "Materials" {${mt.join('\n')}
}
`; const b = zip([['modelo.usda', new TextEncoder().encode(usda)], ...ar]); avisa?.(1); return { blob: b, tri, mats: j, colores: pal.size, imgs: ar.length };
    }
  });
}
