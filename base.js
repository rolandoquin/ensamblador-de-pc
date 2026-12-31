// Base común: materiales, luces RGB, piezas unidas por material y dibujos chicos. Medidas en mm.
{
  const PC = window.PC, T = window.THREE, PI = Math.PI, mats = {};
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z); PC.V = V;

  PC.chico = typeof matchMedia === 'function' && !matchMedia('(pointer:fine)').matches; // celular o tableta
  // Valores compartidos por todos los materiales: marco del gabinete (para oscurecer por dentro) y luces RGB
  const U = PC.u = {
    pcInv: { value: new T.Matrix4() }, pcMin: { value: V(1e6, 1e6, 1e6) }, pcMax: { value: V(1e6 + 1, 1e6 + 1, 1e6 + 1) }, pcAb: { value: new T.Vector2(1, 0) }, pcF: { value: new T.Vector2(.95, .34) },
    pcT: { value: 0 }, pcM: { value: 1 }, pcA: { value: new T.Color('#ff3d81') }, pcB: { value: new T.Color('#2f7bff') }, pcK: { value: 1 }, mesa: { value: new T.Vector4(-1e3, 1e3, -1e3, 1e3) } // bordes de la mesa, para que la luz de las lámparas no se salga
  };
  const GLSL = `uniform float pcT; uniform float pcM; uniform vec3 pcA; uniform vec3 pcB; uniform float pcK;
    vec3 pcHsv(float h){ vec3 p=abs(fract(h+vec3(0.,.66667,.33333))*6.-3.); vec3 c=clamp(p-1.,0.,1.); return c*c; }
    vec3 pcLuz(float f){
      if(pcM<.5) return pcA*pcK;
      if(pcM<1.5) return mix(pcA,pcB,.5+.5*sin(6.28318*(f+pcT*.10)))*pcK;
      if(pcM<2.5) return pcHsv(f+pcT*.08)*pcK;
      if(pcM<3.5) return pcA*pcK*(.06+.94*pow(.5+.5*sin(pcT*1.5),1.6));
      float q=fract(f-pcT*.35); return mix(pcA,pcB,.5+.5*sin(6.28318*f*.5))*pcK*(.10+1.5*pow(q,3.));
    }`;
  PC.GLSL = GLSL; PC.colorLuz = f => { // la misma cuenta, para las luces de verdad
    const A = U.pcA.value, B = U.pcB.value, t = U.pcT.value, m = U.pcM.value, k = U.pcK.value, mix = (p, q, s) => p.clone().lerp(q, s), s = x => .5 + .5 * Math.sin(x);
    if (m < .5) return A.clone().multiplyScalar(k); if (m < 1.5) return mix(A, B, s(2 * PI * (f + t * .10))).multiplyScalar(k);
    if (m < 2.5) { const h = f + t * .08, c = o => { const p = Math.abs((((h + o) % 1 + 1) % 1) * 6 - 3) - 1, q = Math.max(0, Math.min(1, p)); return q * q; }; return new T.Color(c(0), c(.66667), c(.33333)).multiplyScalar(k); }
    if (m < 3.5) return A.clone().multiplyScalar(k * (.06 + .94 * s(t * 1.5) ** 1.6)); return mix(A, B, .5).multiplyScalar(k * .7);
  };

  // modo 1: el color va en cada vértice; modo 2: también la rugosidad, el metal, el relieve y el barniz, así todo sale en un solo dibujo
  const LIN = 'vColor=vec4(mix(pow(color.rgb*.9478672986+vec3(.0521327014),vec3(2.4)),color.rgb*.0773993808,vec3(lessThanEqual(color.rgb,vec3(.04045)))),1.);', CH = T.ShaderChunk;
  // las luces de colores y la lámpara son puntos sin tamaño: en lo pulido dejarían un destello donde no hay ninguna lámpara. Ahí alcanza con el reflejo del cuarto
  { const l = CH.lights_fragment_begin, a = l.indexOf('NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )'), b = l.indexOf('PointLight pointLight;', a), f = '#pragma unroll_loop_end', c = l.indexOf(f, b); if (a > 0 && b > 0 && c > 0) CH.lights_fragment_begin = l.slice(0, b) + '\n#ifdef STANDARD\nvec3 espP = reflectedLight.directSpecular, espC = clearcoatSpecularDirect;\n#endif\n' + l.slice(b, c + f.length) + '\n#ifdef STANDARD\nreflectedLight.directSpecular = mix( espP, reflectedLight.directSpecular, smoothstep( .16, .56, material.roughness ) );\n#ifdef USE_CLEARCOAT\nclearcoatSpecularDirect = mix( espC, clearcoatSpecularDirect, smoothstep( .16, .56, material.clearcoatRoughness ) );\n#endif\n#endif\n' + l.slice(c + f.length); }
  PC.enganchar = (m, luz = 0, modo = 0) => {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, { pcI: { value: luz } }); if (modo) s.vertexShader = s.vertexShader.replace('#include <color_vertex>', LIN + (modo > 1 ? 'vPb=pb;' : '')); if (modo > 1) { const n = m.normalMap, c = m.clearcoat > 0; s.vertexShader = 'attribute vec4 pb; varying vec4 vPb;\n' + s.vertexShader; s.fragmentShader = 'varying vec4 vPb;\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vPb.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vPb.y;'); if (n) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', CH.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.xy *= vPb.z;')); if (c) s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', CH.lights_physical_fragment.replace('material.clearcoat = clearcoat;', `material.clearcoat = ${n ? 'vPb.w' : 'vPb.z'};`).replace('material.clearcoatRoughness = clearcoatRoughness;', `material.clearcoatRoughness = ${n ? '.12' : 'vPb.w'};`)); }
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vPcP; varying vec3 vPcN; uniform mat4 pcInv; ${luz ? 'attribute float fase; varying float vFase;' : ''}`)
        .replace('#include <project_vertex>', `#include <project_vertex>
          { mat4 q=modelMatrix;
          #ifdef USE_INSTANCING
            q=q*instanceMatrix;
          #endif
          vPcP=(pcInv*q*vec4(transformed,1.)).xyz; vPcN=normalize(mat3(pcInv)*mat3(q)*objectNormal); ${luz ? 'vFase=fase;' : ''} }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vPcP; varying vec3 vPcN; uniform vec3 pcMin; uniform vec3 pcMax; uniform vec2 pcAb; uniform vec2 pcF; ${luz ? 'uniform float pcI; varying float vFase;' + GLSL : ''}`)
        .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        { vec3 q=vPcP+vPcN*(gl_FrontFacing?6.:-6.); vec3 a=smoothstep(pcMin-2.,pcMin+2.,q)*(1.-smoothstep(pcMax-2.,pcMax+2.,q)); float dentro=a.x*a.y*a.z;
          vec3 l=pcMax-pcMin; float hz=(pcMax.z-q.z)/l.z; float hx=(pcMax.x-q.x)/l.x; float hondo=clamp(mix(hz,min(hz,hx*1.25),pcAb.y),0.,1.);
          vec3 b=min(q-pcMin,pcMax-q)/l; float rinc=smoothstep(0.,.14,min(mix(b.x,min(b.x,(q.x-pcMin.x)/l.x),pcAb.y),b.y));
          float f=mix(1.,mix(pcF.x,pcF.y,pow(hondo,.7))*mix(.62,1.,rinc),dentro);
          reflectedLight.indirectDiffuse*=f; reflectedLight.indirectSpecular*=mix(f,1.,.25); }`);
      const ca = m.userData.cam; if (ca) { Object.assign(s.uniforms, { camA: { value: new T.Color(ca[0]) }, camB: { value: new T.Color(ca[1]) }, camC: { value: new T.Color(ca[2]) } }); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 camA; uniform vec3 camB; uniform vec3 camC;').replace('#include <color_fragment>', `#include <color_fragment>
        { float q=clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.); q=clamp(pow(q,1.2)+.10*sin(vPcP.y*.012+vPcP.x*.009+vPcP.z*.007),0.,1.); diffuseColor.rgb=q>.62?mix(camB,camA,smoothstep(.62,.94,q)):mix(camC,camB,smoothstep(.20,.62,q)); }`); }
      if (luz) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_EMISSIVEMAP\ntotalEmissiveRadiance+=pcLuz(vFase)*pcI*emissiveColor.rgb;\n#else\ntotalEmissiveRadiance+=pcLuz(vFase)*pcI;\n#endif');
    };
    m.customProgramCacheKey = () => 'pc' + (luz ? 'L' : '') + modo + (modo > 1 ? (m.normalMap ? 'n' : '') + (m.clearcoat > 0 ? 'c' : '') : '') + (m.userData.cam ? 'Q' : '');
    return m;
  };
  const M = PC.M = (color, rug = .5, met = 0, ex = {}) => {
    const k = [color, rug, met, JSON.stringify(ex)].join('|'); if (mats[k]) return mats[k];
    const { nor, ne, tile, malla, cam, dib, ...resto } = ex, m = new T.MeshPhysicalMaterial({ color, roughness: rug, metalness: met, ...resto }); if (dib) { m.map = PC.tex[dib](); m.userData.tile = tile || 40; } if (cam) m.userData.cam = cam.split(',');
    if (nor) { const q = PC.tex[nor](); m.normalMap = q.nor || q; m.normalScale.setScalar(ne || .2); m.userData.tile = tile || 40; }
    if (malla) { m.map = PC.tex.malla(malla); m.transparent = true; m.side = T.DoubleSide; m.userData.tile = tile || 40; m.depthWrite = false; }
    m.userData.fijo = true; if (nor === 'pelusa' || nor === 'tela') m.userData.tri = 1; if (!malla && !resto.transparent && !cam && !dib) { const cc = resto.clearcoat || 0, sim = (!nor || nor === 'horno') && Object.keys(resto).every(q => q === 'clearcoat' || q === 'clearcoatRoughness' || q === 'side'); m.userData.fam = sim ? { k: 'S' + (nor ? 1 : 0) + (cc ? 1 : 0) + (resto.side || 0), n: nor, c: cc, s: resto.side || 0, pb: [rug, met, nor ? ne || .2 : cc, nor ? cc : resto.clearcoatRoughness ?? 0].map(v => Math.round(Math.min(1, v) * 255)) } : { k: JSON.stringify([rug, met, ex]), ex, rug, met }; m.userData.srgb = (h => [h >> 16, h >> 8 & 255, h & 255])(m.color.getHex()); } return mats[k] = PC.enganchar(m);
  };
  // material compartido por toda una familia de superficies
  const fams = {}, famMat = f => fams[f.k] ||= (() => { let m; if (f.pb) { m = new T.MeshPhysicalMaterial({ roughness: 1, metalness: 1, vertexColors: true, side: f.s, clearcoat: f.c ? 1 : 0 }); if (f.n) { m.normalMap = PC.tex.horno(); m.userData.tile = 40; } } else { const { nor, ne, tile, ...resto } = f.ex; m = new T.MeshPhysicalMaterial({ roughness: f.rug, metalness: f.met, vertexColors: true, ...resto }); if (nor) { const q = PC.tex[nor](); m.normalMap = q.nor || q; m.normalScale.setScalar(ne || .2); m.userData.tile = tile || 40; if (nor === 'pelusa' || nor === 'tela') m.userData.tri = 1; } } m.userData.fijo = true; return PC.enganchar(m, 0, f.pb ? 2 : 1); })();
  // material difusor de las luces RGB; su color sale de las opciones de luz
  PC.L = (k = 1.6, base = '#8d9398', rug = .4) => { const c = 'L' + k + base + rug; if (mats[c]) return mats[c]; const m = PC.enganchar(new T.MeshPhysicalMaterial({ color: base, roughness: rug }), k); m.userData = { fijo: true, rgb: true, k }; return mats[c] = m; };
  PC.halo = (k = .5) => { const c = 'halo' + k; if (mats[c]) return mats[c]; // resplandor alrededor de una luz
    const m = new T.ShaderMaterial({ uniforms: { ...U, pcI: { value: k } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: 'attribute float fase; varying float vFase; varying vec2 vU; void main(){ vFase=fase; vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying float vFase; varying vec2 vU; uniform float pcI; ${GLSL} void main(){ float d=length(vU-.5)*2.; float a=pow(max(0.,1.-d),2.2); gl_FragColor=vec4(pcLuz(vFase)*pcI*a,1.); }` });
    m.userData = { fijo: true, rgb: true, uv: true }; return mats[c] = m; };
  // resplandor de la tira de luces sobre la pared
  PC.barrido = () => mats.barrido ||= (() => { const m = new T.ShaderMaterial({ uniforms: { ...U, pcI: { value: 1 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; uniform float pcI; ${GLSL} void main(){ float y=vU.y-.42; float a=(y>0.?exp(-y*7.2):exp(y*9.))*smoothstep(0.,.3,vU.x)*smoothstep(1.,.7,vU.x); a*=smoothstep(1.,.7,vU.y)*smoothstep(0.,.2,vU.y); gl_FragColor=vec4(pcLuz(vU.x*.9-.1)*pcI*a,1.); }` }); m.userData = { fijo: true }; return m; })();
  // resplandor de una tira de luz sobre la pared donde está pegada
  PC.haloTira = () => mats.haloTira ||= (() => { const m = new T.ShaderMaterial({ uniforms: { ...U, pcI: { value: .5 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float fase; varying float vFase; varying vec2 vU; void main(){ vFase=fase; vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying float vFase; varying vec2 vU; uniform float pcI; ${GLSL} void main(){ float y=abs(vU.y-.5)*2.; float a=(exp(-y*5.2)-.0055)*smoothstep(0.,.06,vU.x)*smoothstep(1.,.94,vU.x); gl_FragColor=vec4(pcLuz(vFase)*pcI*max(0.,a),1.); }` }); m.userData = { fijo: true, rgb: true, uv: true }; return m; })();
  PC.led = (color, i = 2.4) => { const k = 'led' + color + i; if (mats[k]) return mats[k]; const m = PC.enganchar(new T.MeshStandardMaterial({ color: '#111', emissive: color, emissiveIntensity: i, roughness: .4 })); m.userData.fijo = true; return mats[k] = m; };

  const N = PC.N = {
    negro: () => M('#17181a', .5, .12, { nor: 'horno', ne: .2 }), mate: () => M('#121315', .72), plast: () => M('#1b1c1f', .46), brillo: () => M('#0a0b0c', .14, 0, { clearcoat: 1, clearcoatRoughness: .06 }), grafito: () => M('#2c3034', .5, .3, { nor: 'horno', ne: .18 }),
    plata: () => M('#c9ccce', .34, .85), alu: () => M('#c3c6c9', .32, .95), aluMate: () => M('#aeb2b5', .5, .85), acero: () => M('#c4c7c9', .26, 1), niquel: () => M('#d3d1cb', .16, 1), cobre: () => M('#c8774b', .24, 1), oro: () => M('#d9b45c', .28, 1),
    blanco: () => M('#e6e8e8', .44), hueco: () => M('#050506', .95), goma: () => M('#18191a', .88), zinc: () => M('#c9c6b4', .36, .9), rojo: () => M('#b3151a', .4), gris: () => M('#55595d', .5, .3), madera: () => M('#a87b50', .6)
  };

  const uvMM = PC.uvMM = (g, tile) => {
    const p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2);
    const tri = !g.index; for (let i = 0; i < p.count; i++) { const j = tri ? i - i % 3 : i, m = tri ? Math.min(3, p.count - j) : 1; let a = 0, b = 0, c = 0; for (let k = j; k < j + m; k++) { a += n.getX(k); b += n.getY(k); c += n.getZ(k); } a = Math.abs(a); b = Math.abs(b); c = Math.abs(c); const x = p.getX(i), y = p.getY(i), z = p.getZ(i), [s, t] = c >= a && c >= b ? [x, y] : a >= b ? [z, y] : [x, z]; u[i * 2] = s / tile; u[i * 2 + 1] = t / tile; }
    g.setAttribute('uv', new T.BufferAttribute(u, 2));
  };

  // ---- contornos
  const rec = PC.rec = (x, y, w, h, r = 0, n = 4) => {
    if (!r) return [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]]; r = Math.min(r, w / 2, h / 2);
    const o = []; for (const [cx, cy, a] of [[1, -1, -PI / 2], [1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI]]) for (let i = 0; i <= n; i++) { const b = a + PI / 2 * i / n; o.push([x + cx * (w / 2 - r) + r * Math.cos(b), y + cy * (h / 2 - r) + r * Math.sin(b)]); } return o;
  };
  const circ = PC.circ = (x, y, r, n = 40, a0 = 0) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(a0 + i / n * 2 * PI), y + r * Math.sin(a0 + i / n * 2 * PI)]);
  const forma = (pts, hs = []) => { const s = new T.Shape(pts.map(q => new T.Vector2(...q))); for (const h of hs) s.holes.push(new T.Path(h.map(q => new T.Vector2(...q)))); return s; };
  PC.forma = forma;

  // ---- junta la geometría por material para dibujar poco
  const copiaG = g => { const n = new T.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k].clone()); n.setIndex(g.index.clone()); return n; };
  class Lote {
    constructor() { this.m = new Map(); this.sueltos = []; }
    pon(mat, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
      const n = g.index ? mat.userData.tri ? g.toNonIndexed() : copiaG(g) : g; if (rx || ry || rz) n.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz))); if (x || y || z) n.translate(x, y, z);
      if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(n); this.ult = n; return this;
    }
    // degradado entre dos colores en la última pieza puesta; eje 0, 1 o 2, de la medida a hasta la b
    deg(c1, c2, eje, a, b) { const f = c => { const h = new T.Color(c).getHex(); return [h >> 16, h >> 8 & 255, h & 255]; }; this.ult.userData.deg = [f(c1), f(c2), eje, a, b]; return this; }
    caja(mat, w, h, d, x, y, z, r = 0) { return this.pon(mat, r ? new T.RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d), x, y, z); }
    cil(mat, d, l, x, y, z, eje = 'z', n = 20, d2 = d) { return this.pon(mat, new T.CylinderGeometry(d2 / 2, d / 2, l, n), x, y, z, eje === 'z' ? PI / 2 : 0, 0, eje === 'x' ? PI / 2 : 0); }
    // chapa plana en cualquier plano: xy [x,y], xz [x,z], yz [z,y]; ocupa de o a o+t
    chapa(mat, plano, pts, hs, t, o, bisel = 0) {
      const f = { xy: ([a, b]) => [a, b], xz: ([a, b]) => [a, -b], yz: ([a, b]) => [-a, b] }[plano], g = new T.ExtrudeGeometry(forma(pts.map(f), hs.map(h => h.map(f))), { depth: Math.max(.01, t - 2 * bisel), bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelOffset: -bisel, bevelSegments: 2, curveSegments: 1 });
      if (bisel) g.translate(0, 0, bisel); return this.pon(mat, g, plano === 'yz' ? o : 0, plano === 'xz' ? o : 0, plano === 'xy' ? o : 0, plano === 'xz' ? -PI / 2 : 0, plano === 'yz' ? PI / 2 : 0);
    }
    plano(mat, w, h, x, y, z, rx = 0, ry = 0, rz = 0) { return this.pon(mat, new T.PlaneGeometry(w, h), x, y, z, rx, ry, rz); }
    // pieza luminosa: fase(x,y,z) dice en qué punto del recorrido de color está cada parte
    luz(mat, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, fase = 0) {
      this.pon(mat, g, x, y, z, rx, ry, rz); const p = this.ult.attributes.position, f = new Float32Array(p.count); for (let i = 0; i < p.count; i++) f[i] = typeof fase === 'function' ? fase(p.getX(i), p.getY(i), p.getZ(i)) : fase; this.ult.setAttribute('fase', new T.BufferAttribute(f, 1)); return this;
    }
    luzCaja(mat, w, h, d, x, y, z, fase = 0, r = 0) { return this.luz(mat, r ? new T.RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d, Math.ceil(w / 12), Math.ceil(h / 12), 1), x, y, z, 0, 0, 0, fase); }
    halo(w, h, x, y, z, rx = 0, ry = 0, rz = 0, fase = 0, k = .5) { return this.luz(PC.halo(k), new T.PlaneGeometry(w, h), x, y, z, rx, ry, rz, fase); }
    calco(w, h, x, y, z, fn, ex = {}) {
      const m = PC.enganchar(new T.MeshPhysicalMaterial({ map: ex.lcd && PC.lcdTex ? PC.lcdTex(w, h, fn, ex.dens, ex.lcd) : PC.tex.calco(w, h, fn, ex.dens), transparent: !ex.opaco, roughness: ex.rug ?? .5, metalness: ex.met || 0, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: !!ex.opaco, ...(ex.luz ? { emissive: '#fff', emissiveIntensity: ex.luz } : {}) }));
      if (ex.luz) m.emissiveMap = m.map; const q = new T.Mesh(new T.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.set(ex.rx || 0, ex.ry || 0, ex.rz || 0, 'YXZ'); q.translateZ(ex.sep ?? .12); q.receiveShadow = true; q.userData.calco = true; this.sueltos.push(q); return this;
    }
    mas(o) { this.sueltos.push(o); return this; }
    grupo(sinSombra) {
      const g = new T.Group(), F = new Map(); for (const [mat, geos] of this.m) { const f = mat.userData.fam ? mat.userData.fam.k : mat; if (!F.has(f)) F.set(f, []); F.get(f).push([mat, geos]); }
      for (const l of F.values()) {
        const m0 = l[0][0], fa = m0.userData.fam, col = fa && (fa.pb || l.length > 1 || l[0][1].some(q => q.userData.deg)), mat = col ? famMat(fa) : m0, rgb = mat.userData.rgb, conUV = mat.map || mat.normalMap || mat.emissiveMap || mat.userData.uv, propia = mat.userData.uv, tile = mat.userData.tile || 40, tri = mat.userData.tri, casa = mat.userData.casa; let nv = 0, ni = 0, np = 0; for (const [, gs] of l) for (const q of gs) { const c = q.attributes.position.count; nv += c; ni += q.index ? q.index.count : c; }
        const P = new Float32Array(nv * 3), N3 = new Float32Array(nv * 3), U2 = conUV ? new Float32Array(nv * 2) : null, C = col ? new Uint8Array(nv * 4) : null, B = col && fa.pb ? new Uint8Array(nv * 4) : null, A = rgb ? new Float32Array(nv) : null, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, k = 0;
        for (const [mt, gs] of l) for (const q of gs) { const a = q.attributes, c = a.position.count, p = a.position.array, n = a.normal.array; P.set(p, v * 3); N3.set(n, v * 3); if (q.index) { const x = q.index.array; for (let i = 0; i < x.length; i++) I[k++] = x[i] + v; } else for (let i = 0; i < c; i++) I[k++] = v + i;
          if (C) { const [x, y, z] = mt.userData.srgb; for (let i = v * 4, e = i + c * 4; i < e; i += 4) { C[i] = x; C[i + 1] = y; C[i + 2] = z; C[i + 3] = 255; } const dg = q.userData.deg; if (dg) { const [c1, c2, eje, da, db] = dg; for (let i = 0; i < c; i++) { let t = Math.max(0, Math.min(1, (p[i * 3 + eje] - da) / (db - da))); t = t * t * (3 - 2 * t); const j = (v + i) * 4; for (let o = 0; o < 3; o++) C[j + o] = Math.round(c1[o] + (c2[o] - c1[o]) * t); } } } if (B) { const [x, y, z, w] = mt.userData.fam.pb; for (let i = v * 4, e = i + c * 4; i < e; i += 4) { B[i] = x; B[i + 1] = y; B[i + 2] = z; B[i + 3] = w; } } if (A && a.fase) A.set(a.fase.array, v);
          if (U2) { if (propia) { if (a.uv) U2.set(a.uv.array, v * 2); } else if (casa) { const [cw, ch, gi, su] = casa; let lar = null, du = 0, dv = 0; if (su) { q.computeBoundingBox(); const s = q.boundingBox.getSize(V()); lar = [s.x, s.y, s.z]; np++; du = (np * .3819) % 1; dv = (np * .7236) % 1; } for (let i = 0; i < c; i++) { const j = i * 3, na = Math.abs(n[j]), nb = Math.abs(n[j + 1]), nc = Math.abs(n[j + 2]), [e, f] = nc >= na && nc >= nb ? [0, 1] : na >= nb ? [2, 1] : [0, 2], g = su ? lar[f] > lar[e] : gi, o = (v + i) * 2; U2[o] = p[j + (g ? f : e)] / cw + du; U2[o + 1] = p[j + (g ? e : f)] / ch + dv; } } else for (let i = 0; i < c; i++) { const j = i * 3; let na = n[j], nb = n[j + 1], nc = n[j + 2]; if (tri && !q.index) { const t = (i - i % 3) * 3; na = n[t] + n[t + 3] + n[t + 6]; nb = n[t + 1] + n[t + 4] + n[t + 7]; nc = n[t + 2] + n[t + 5] + n[t + 8]; } na = Math.abs(na); nb = Math.abs(nb); nc = Math.abs(nc); const o = (v + i) * 2; if (nc >= na && nc >= nb) { U2[o] = p[j] / tile; U2[o + 1] = p[j + 1] / tile; } else if (na >= nb) { U2[o] = p[j + 2] / tile; U2[o + 1] = p[j + 1] / tile; } else { U2[o] = p[j] / tile; U2[o + 1] = p[j + 2] / tile; } } } v += c; }
        const u = new T.BufferGeometry(); u.setAttribute('position', new T.BufferAttribute(P, 3)); u.setAttribute('normal', new T.BufferAttribute(N3, 3)); if (U2) u.setAttribute('uv', new T.BufferAttribute(U2, 2)); if (C) u.setAttribute('color', new T.BufferAttribute(C, 4, true)); if (B) u.setAttribute('pb', new T.BufferAttribute(B, 4, true)); if (A) u.setAttribute('fase', new T.BufferAttribute(A, 1)); u.setIndex(new T.BufferAttribute(I, 1));
        const me = new T.Mesh(u, mat), hal = mat.isShaderMaterial; me.castShadow = !sinSombra && !hal && !mat.transparent; me.receiveShadow = !hal; me.matrixAutoUpdate = false; if (hal) me.renderOrder = 8; g.add(me);
      }
      this.sueltos.forEach(q => g.add(q)); return g;
    }
  }
  PC.Lote = Lote;

  // ---- formas curvas
  PC.tubo = (pts, d, seg = 24, rad = 8, tens) => new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'centripetal', tens), seg, d / 2, rad);
  // superficie que pasa por secciones con la misma cantidad de puntos: [[ [x,y,z]… ]…]
  PC.loft = (sec, tapas = true) => {
    const n = sec[0].length, p = [], ix = []; sec.forEach(s => s.forEach(q => p.push(...q)));
    for (let i = 0; i < sec.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; ix.push(a, b, d, a, d, c); }
    if (tapas) for (const [i, inv] of [[0, 0], [sec.length - 1, 1]]) { const c = sec[i].reduce((q, r) => [q[0] + r[0] / n, q[1] + r[1] / n, q[2] + r[2] / n], [0, 0, 0]), k = p.length / 3; p.push(...c); for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; inv ? ix.push(k, a, b) : ix.push(k, b, a); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
  };
  // aspas curvas de ventilador, con eje en z
  PC.aspas = (n, r0, r1, alto, o = {}) => {
    const { barr = .55, cuerda = 1, curva = .13, torsion = .3, nu = 10, nv = 5 } = o, p = [], ix = [];
    for (let b = 0; b < n; b++) { const a0 = b * 2 * PI / n, k = p.length / 3;
      for (let i = 0; i <= nu; i++) { const u = i / nu, r = r0 + (r1 - r0) * u, c = a0 + barr * u * u, h = PI / n * cuerda * (1 - .10 * u) * (u > .86 ? Math.sqrt(1 - ((u - .86) / .14) ** 2 * .45) : 1);
        for (let j = 0; j <= nv; j++) { const v = j / nv * 2 - 1, a = c + v * h; p.push(r * Math.cos(a), r * Math.sin(a), -v * alto / 2 * (1 - torsion * u) + alto * curva * (1 - v * v)); } }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = k + i * (nv + 1) + j, c = a + nv + 1; ix.push(a, a + 1, c + 1, a, c + 1, c); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
  };

  // ---- dibujo de textos en calcos
  const F = PC.F = (x, t, px, py, mm, o = {}) => { x.font = `${o.est || ''} ${o.peso || 700} ${mm}px ${o.fuente || 'Arial, Helvetica, sans-serif'}`; x.fillStyle = o.color || '#fff'; x.textAlign = o.al || 'left'; x.textBaseline = o.base || 'alphabetic'; if ('letterSpacing' in x) x.letterSpacing = (o.esp || 0) + 'px'; x.fillText(t, px, py, o.max); return x.measureText(t).width; };
  PC.redondo = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); };

  // ---- texturas propias de esta página
  const memo = {}, una = (k, f) => memo[k] || (memo[k] = f()), { lienzo, aTextura } = PC.tex;
  Object.assign(PC.tex, {
    malla: t => una('malla' + t, () => { // chapa perforada: el agujero es transparente; el cuadro mide `tile` mm
      const n = 256, c = lienzo(n, n), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'destination-out';
      const q = { fina: 16, media: 10, hex: 6, grande: 5 }[t] || 10, p = n / q;
      for (let j = -1; j <= q; j++) for (let i = -1; i <= q; i++) { const a = (i + (j & 1 ? .5 : 0) + .25) * p, b = (j + .5) * p; x.beginPath(); if (t === 'hex') { for (let k = 0; k < 6; k++) x.lineTo(a + p * .47 * Math.cos(PI / 6 + k * PI / 3), b + p * .47 * Math.sin(PI / 6 + k * PI / 3)); } else x.arc(a, b, p * (t === 'fina' ? .37 : .39), 0, 7); x.fill(); }
      if (t === 'tri') { x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, n, n); x.fillStyle = '#fff'; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'destination-out'; const w = n / 5, h = n / 6; for (let j = 0; j < 6; j++) for (let i = -1; i < 6; i++) { const a = i * w + (j & 1 ? w / 2 : 0), b = j * h; x.beginPath(); x.moveTo(a + 5, b + 5); x.lineTo(a + w - 5, b + 5); x.lineTo(a + w / 2, b + h - 5); x.fill(); } }
      const o = aTextura(c, true); o.anisotropy = 16; return o;
    }),
    aletas: () => una('aletas', () => { const n = 256, c = lienzo(n, n), x = c.getContext('2d'), im = x.createImageData(n, n); // panal de radiador
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const b = (j % 64) / 64, tubo = b < .16, z = Math.abs(((i / 16 + (b > .16 ? Math.abs((b - .16) / .84 * 2 - 1) : 0) * 1.0) % 1) * 2 - 1), v = tubo ? 74 : 12 + 54 * (z > .72 ? 1 : 0), k = (j * n + i) * 4; im.data[k] = im.data[k + 1] = v; im.data[k + 2] = v * 1.03; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); return aTextura(c, true); }),
    tela: () => una('tela', () => { const n = 128, c = lienzo(n, n), x = c.getContext('2d'), im = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = Math.sin(i / n * 2 * PI * 32), b = Math.sin(j / n * 2 * PI * 32), s = (Math.floor(i / 2) + Math.floor(j / 2)) & 1, k = (j * n + i) * 4; im.data[k] = 128 + (s ? a : 0) * 60 + (PC.azar() - .5) * 26; im.data[k + 1] = 128 + (s ? 0 : b) * 60 + (PC.azar() - .5) * 26; im.data[k + 2] = 235; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); return aTextura(c); }),
    trenza: () => una('trenza', () => { const n = 64, c = lienzo(n, n), x = c.getContext('2d'), im = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = ((i + j) / 16) % 1, b = ((i - j + 64) / 16) % 1, k = (j * n + i) * 4, s = (Math.floor((i + j) / 16) + Math.floor((i - j + 64) / 16)) & 1, h = s ? a : b; im.data[k] = 128 + (h - .5) * 150; im.data[k + 1] = 128 + (s ? 1 : -1) * (h - .5) * 150; im.data[k + 2] = 220; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); return aTextura(c); }),
    madera: t => una('madera' + t, () => { // veta larga en la dirección x
      const w = 1024, h = 512, c = lienzo(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), D = im.data, g = Array.from({ length: 96 }, PC.azar), g2 = Float32Array.from({ length: 64 * 64 }, PC.azar), [A, B, C] = { roble: [[196, 158, 112], [150, 108, 68], [222, 190, 146]], nogal: [[104, 70, 48], [58, 37, 26], [136, 96, 68]], haya: [[222, 188, 146], [196, 156, 112], [238, 212, 176]], bambu: [[214, 184, 120], [184, 150, 84], [234, 210, 152]], cerezo: [[150, 78, 50], [108, 48, 30], [184, 108, 74]], gris: [[142, 138, 133], [106, 103, 99], [172, 168, 162]], negro: [[38, 36, 35], [22, 21, 21], [54, 51, 49]], blanco: [[232, 230, 226], [214, 211, 206], [240, 239, 236]] }[t] || [[196, 158, 112], [150, 108, 68], [222, 190, 146]];
      const col = (n, esc, des) => { const i0 = new Int32Array(w), i1 = new Int32Array(w), u = new Float32Array(w); for (let i = 0; i < w; i++) { const a = i / w * esc + des, k = Math.floor(a), f = a - k; i0[i] = (k % n + n) % n; i1[i] = (i0[i] + 1) % n; u[i] = f * f * (3 - 2 * f); } return [i0, i1, u]; }, rasgo = col(16, 16, 0), linea = (r, F, n, out) => { const k = Math.floor(r), f = r - k, v = f * f * (3 - 2 * f), a = ((k % n + n) % n) * 64, b = (((k + 1) % n + n) % n) * 64, [i0, i1, u] = F; for (let i = 0; i < w; i++) { const p = i0[i], q = i1[i], s = u[i]; out[i] = (g2[a + p] * (1 - s) + g2[a + q] * s) * (1 - v) + (g2[b + p] * (1 - s) + g2[b + q] * s) * v; } }, L1 = new Float32Array(w), L2 = new Float32Array(w), ho = [0, 1, 2, 3].map(q => col(4, 4, q * 3));
      for (let j = 0; j < h; j++) { const tabla = Math.floor(j / (h / 4)), e = (j % (h / 4)) / (h / 4), y = j / h * 32 + tabla * 7.3, d = (.93 + g[tabla] * .13) * (e < .006 || e > .994 ? .55 : 1); linea(y * .5, ho[tabla], 32, L1); linea(j / h * 256, rasgo, 64, L2);
        for (let i = 0, k = j * w * 4; i < w; i++, k += 4) { const v = .5 + .5 * Math.sin((y * 3.6 + L1[i] * 4.4 + tabla * 2) * 2.1), p = v * Math.sqrt(v) * .40 + L2[i] * .60; if (p < .5) { const q = p * 2, r = 1 - q; D[k] = (C[0] * r + A[0] * q) * d; D[k + 1] = (C[1] * r + A[1] * q) * d; D[k + 2] = (C[2] * r + A[2] * q) * d; } else { const q = p * 2 - 1, r = 1 - q; D[k] = (A[0] * r + B[0] * q) * d; D[k + 1] = (A[1] * r + B[1] * q) * d; D[k + 2] = (A[2] * r + B[2] * q) * d; } D[k + 3] = 255; } }
      x.putImageData(im, 0, 0); return aTextura(c, true);
    })
  });

  // ---- ventiladores (el eje mira a +z, que es por donde se los ve)
  const TIPOS = {
    noctua: { marco: '#cdb793', aspa: '#64402d', n: 9, goma: '#6e4633', r: .57 }, chromax: { marco: '#17181a', aspa: '#1b1c1e', n: 9, goma: '#101112' }, arctic: { marco: '#17181a', aspa: '#1c1d20', n: 5, cu: 1.22 }, arcticB: { marco: '#e8eaea', aspa: '#eceeee', n: 5, cu: 1.22 },
    silent: { marco: '#141517', aspa: '#1a1b1d', n: 7, cu: 1.12 }, basico: { marco: '#1a1b1d', aspa: '#212326', n: 7 }, basicoB: { marco: '#e4e6e6', aspa: '#e9ebeb', n: 7 },
    aro: { marco: '#141518', aspa: '#c9ced4', n: 7, cu: 1.05, luz: 'aro', trans: 1 }, aroB: { marco: '#e6e8e9', aspa: '#eef1f4', n: 7, cu: 1.05, luz: 'aro', trans: 1 }, doble: { marco: '#131416', aspa: '#d4d9df', n: 7, luz: 'doble', trans: 1 }, dobleB: { marco: '#e6e8e9', aspa: '#f0f3f6', n: 7, luz: 'doble', trans: 1 },
    lcd: { marco: '#141518', aspa: '#1b1d20', n: 7, cu: 1.08, luz: 'lados', lcd: 1 }, lcdB: { marco: '#e8eaeb', aspa: '#f0f2f3', n: 7, cu: 1.08, luz: 'lados', lcd: 1 }, redux: { marco: '#8f959a', aspa: '#a9aeb2', n: 9 }, lados: { marco: '#141518', aspa: '#1b1d20', n: 7, cu: 1.08, luz: 'lados' }, ladosB: { marco: '#e8eaeb', aspa: '#f0f2f3', n: 7, cu: 1.08, luz: 'lados' }, cubo: { marco: '#141517', aspa: '#c4cad0', n: 7, luz: 'cubo', trans: 1 }, cuboB: { marco: '#e6e8e9', aspa: '#eef1f4', n: 7, luz: 'cubo', trans: 1 }
  };
  const vcache = {};
  PC.TIPOS_VENT = TIPOS;
  PC.vent = (tipo = 'basico', s = 120, t = 25) => { // tipo puede traer colores: 'aro|marco|aspas|terminación'
    const k = tipo + s + 't' + t; if (!vcache[k]) {
      const [t0, cm, ca, te] = tipo.split('|'), c = { ...(TIPOS[t0] || TIPOS.basico) }; if (cm) c.marco = cm; if (ca) c.aspa = ca; if (cm && c.goma) c.goma = ca || cm; const cl = PC.claro(c.marco), a = te ? PC.acab(c.marco, te) : M(c.marco, .52), b = c.trans ? M(c.aspa, .28, 0, { side: T.DoubleSide, transparent: true, opacity: .62, depthWrite: true }) : M(c.aspa, .44, 0, { side: T.DoubleSide }), L = new Lote(), R = s / 2 - 2.6, hu = [circ(0, 0, R, 64), ...[-1, 1].flatMap(p => [-1, 1].map(q => circ(p * (s * .4375), q * (s * .4375), 2.3, 12)))];
      for (const z of [t / 2 - 4, -t / 2]) L.chapa(a, 'xy', rec(0, 0, s, s, s * .07, 5), hu, 4, z, .5); L.chapa(a, 'xy', circ(0, 0, R + 1.9, 64), [circ(0, 0, R, 64)], t - 1, -t / 2 + .5);
      for (const p of [-1, 1]) for (const q of [-1, 1]) { L.caja(a, s * .10, s * .10, t - 7, p * s * .437, q * s * .437, 0, 2); if (c.goma) L.cil(M(c.goma, .85), 9.5, t + 1, p * s * .4375, q * s * .4375, 0, 'z', 20); }
      for (let i = 0; i < 4; i++) { const g = new T.BoxGeometry(R - 18, 4.4, 2.4); L.pon(a, g.translate((R + 18) / 2, 0, 0), 0, 0, -t / 2 + 1.4, 0, 0, i * PI / 2 + .35); } L.cil(a, 42, 3, 0, 0, -t / 2 + 1.6, 'z', 32);
      const ang = (x, y) => Math.atan2(y, x) / (2 * PI);
      if (c.luz === 'aro' || c.luz === 'doble') { L.luz(PC.L(1.7), new T.TorusGeometry(R + 1.6, 2.1, 8, 80), 0, 0, t / 2 - .4, 0, 0, 0, ang); L.halo(s * 1.28, s * 1.28, 0, 0, t / 2 + 1.5, 0, 0, 0, ang, .28); }
      if (c.luz === 'doble') L.luz(PC.L(1.7), new T.TorusGeometry(R + 1.6, 2.1, 8, 80), 0, 0, -t / 2 + .4, 0, 0, 0, ang);
      if (c.luz === 'lados') for (const [w, h, x, y] of [[s - 14, 3, 0, s / 2 - 1], [s - 14, 3, 0, -s / 2 + 1], [3, s - 14, s / 2 - 1, 0], [3, s - 14, -s / 2 + 1, 0]]) L.luzCaja(PC.L(1.7), w, h, t - 9, x, y, 0, ang, 1);
      if (c.luz === 'lados') { L.luz(PC.L(1.5), new T.TorusGeometry(R - .5, 1.4, 6, 80), 0, 0, t / 2 - 2, 0, 0, 0, ang); L.halo(s * 1.35, s * 1.35, 0, 0, t / 2 + 1, 0, 0, 0, ang, .3); }
      if (c.lcd) { L.cil(M('#0b0c0e', .2, 0, { clearcoat: 1 }), 50, 3, 0, 0, t / 2 + 1, 'z', 48); L.calco(44, 44, 0, 0, t / 2 + 2.6, (x, w) => { x.beginPath(); x.arc(w / 2, w / 2, w / 2, 0, 7); x.save(); x.clip(); PC.visor(x, w, w, 'temp'); x.restore(); }, { lcd: 'c', luz: .95, dens: 7, rug: .1 }); for (let i = 0; i < 3; i++) { const q = new T.BoxGeometry(R - 24, 3, 2); L.pon(a, q.translate((R + 24) / 2, 0, 0), 0, 0, t / 2 + .4, 0, 0, i * 2 * PI / 3 + .4); } }
      const r = new Lote(); r.cil(c.trans ? M(cm && cl ? '#e9ebec' : '#17181b', .4) : b, 40, t * .72, 0, 0, 0, 'z', 40, 37); r.pon(b, PC.aspas(c.n, 18, R - 1.4, t * .78, { cuerda: c.cu || .94, barr: .5 }));
      r.calco(30, 30, 0, 0, t * .36, (x, w) => { x.beginPath(); x.arc(w / 2, w / 2, w / 2 - 1, 0, 7); x.fillStyle = tipo === 'noctua' ? '#3a2318' : cl ? '#d3d6d8' : '#0c0d0e'; x.fill(); x.strokeStyle = tipo === 'noctua' ? '#c9ad84' : '#5a6066'; x.lineWidth = .7; x.beginPath(); x.arc(w / 2, w / 2, w / 2 - 3, .4, 5.2); x.stroke(); }, { dens: 5 });
      if (c.luz === 'cubo' || c.luz === 'doble') { r.luz(PC.L(1.8), new T.TorusGeometry(20.6, 1.9, 8, 48), 0, 0, t * .30, 0, 0, 0, ang); r.halo(s * .92, s * .92, 0, 0, t * .30, 0, 0, 0, ang, .42); }
      vcache[k] = { f: L.grupo(), r: r.grupo() };
    }
    const g = new T.Group(), f = vcache[k].f.clone(), r = vcache[k].r.clone(); r.userData.giro = 1; g.add(f, r); g.userData.compartido = true; return g;
  };

  // el que arma los reflejos es uno solo para toda la página: así no se preparan de nuevo sus programas cada vez que cambia una luz
  PC.pmrem = R => R.pmremU ||= new T.PMREMGenerator(R);
  // ---- luces de estudio (las usan la escena y las miniaturas)
  PC.estudio = (R, s, noche = 0) => {
    const e = new T.Scene(), pared = (c, i) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }); e.add(new T.Mesh(new T.BoxGeometry(40, 24, 40), pared('#c9ccd2', .5)));
    const pl = (w, h, x, y, z, i, c = '#fff') => { const m = new T.Mesh(new T.PlaneGeometry(w, h), pared(c, i)); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    pl(18, 9, -3, 11.5, 6, 7.5, '#fffaf2'); pl(5, 15, -19, 3, 8, 8.5); pl(3, 14, 19, 2, 9, 5.5, '#eef4ff'); pl(16, 4, 6, 4, 19, 1.6); pl(34, 14, 0, -11.8, 4, .3, '#8b8780'); pl(1.4, 14, 12, 3, 17, 5);
    const t = PC.pmrem(R).fromScene(e, .02).texture; s.environment = t; return t;
  };
}
