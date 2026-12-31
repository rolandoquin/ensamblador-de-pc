// Motor de dibujo: pasa la escena por los efectos que pide la calidad elegida (bordes suaves, sombra de contacto, brillo de las luces, reflejo en la mesa y nitidez).
{
  const PC = window.PC, T = window.THREE, V2 = () => new T.Vector2(), HF = T.HalfFloatType;
  const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const pase = (uniforms, fs, defines = {}) => new T.ShaderMaterial({ uniforms, defines, vertexShader: VS, fragmentShader: 'varying vec2 u;\n' + fs, depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending });
  const tx = v => ({ value: v });

  // valores del espejo de la mesa: los usa el material de la mesa
  const ESP = PC.ESP = { espT: tx(null), espM: tx(new T.Matrix4()), espK: tx(0), espL: tx(2.2) };
  // le agrega a un material el reflejo de lo que tiene apoyado; k es cuánto refleja
  PC.conEspejo = (m, k = 1, bor = 0) => {
    const antes = m.onBeforeCompile, clave = m.customProgramCacheKey; m.onBeforeCompile = (s, r) => {
      antes.call(m, s, r); Object.assign(s.uniforms, ESP, { espF: tx(k), espR: tx(bor) });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vEsp;').replace('#include <project_vertex>', '#include <project_vertex>\nvEsp=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vEsp; uniform sampler2D espT; uniform mat4 espM; uniform float espK; uniform float espL; uniform float espF; uniform float espR;').replace('#include <opaque_fragment>', `
        if(espK>0. && vEsp.y>-.02){ vec4 eq=espM*vec4(vEsp,1.); vec2 ep=eq.xy/eq.w; float ec=clamp(dot(normalize(vViewPosition),normal),0.,1.); float ef=.045+.62*pow(1.-ec,3.2);
          vec3 er=vec3(0.); float el=espL+espR, eo=.0016*exp2(espR); er+=textureLod(espT,ep,el).rgb*.34; er+=textureLod(espT,ep+vec2(eo,eo),el).rgb*.165; er+=textureLod(espT,ep+vec2(-eo,eo),el).rgb*.165; er+=textureLod(espT,ep+vec2(eo,-eo),el).rgb*.165; er+=textureLod(espT,ep-vec2(eo,eo),el).rgb*.165;
          outgoingLight+=min(er,vec3(6.))*ef*espK*espF; }
        #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => clave.call(m) + 'E'; return m;
  };

  PC.Motor = class {
    constructor(R, s, cam) {
      this.R = R; this.s = s; this.cam = cam; this.G = { aa: 4, bri: 1, ao: 0, ref: 0, nit: 0 }; this.w = this.h = 8; this.pr = 1; this.fuerza = .3;
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); this.tri = new T.Mesh(g); this.tri.frustumCulled = false; this.cq = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.lisa = !!R.getContext().getContextAttributes()?.antialias; { const gl = R.getContext(); this.f11 = gl.getExtension('EXT_color_buffer_float') ? { format: T.RGBFormat, internalFormat: 'R11F_G11F_B10F' } : {}; } this.maxAA = R.capabilities.maxSamples || 4; this.camE = new T.PerspectiveCamera(); this.fuera = null; // fuera(si): esconde lo que no va en el espejo
      // sombra de contacto a partir de la profundidad
      this.mAO = pase({ d: tx(null), pi: tx(new T.Matrix4()), p: tx(new T.Matrix4()), px: tx(V2()), tam: tx(V2()), r: tx(.62), k: tx(1.15) }, `uniform highp sampler2D d; uniform mat4 pi; uniform mat4 p; uniform vec2 px; uniform vec2 tam; uniform float r; uniform float k;
        vec3 pos(vec2 q){ vec2 t=clamp(floor(q*tam+.01),vec2(0.),tam-1.); vec4 a=pi*vec4(vec3((t+.5)/tam,texelFetch(d,ivec2(t),0).x)*2.-1.,1.); return a.xyz/a.w; } // siempre el centro exacto del píxel
        void main(){ float z=texelFetch(d,ivec2(u*tam+.01),0).x; if(z>=.99999){ gl_FragColor=vec4(1.,1e3,0.,1.); return; }
          vec3 P=pos(u); vec3 a=pos(u+vec2(px.x,0.))-P, b=P-pos(u-vec2(px.x,0.)), c=pos(u+vec2(0.,px.y))-P, e=P-pos(u-vec2(0.,px.y)); vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
          float f=6.28318*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))), s=0., as=px.x/px.y, R=min(r*p[1][1]/-P.z*.5,.16);
          for(int i=0;i<MU;i++){ float q=(float(i)+.5)/float(MU), g=f+q*float(VU)*6.28318; vec2 w2=u+vec2(cos(g)*as,sin(g))*R*q; if(w2.x<.001||w2.x>.999||w2.y<.001||w2.y>.999) continue; vec3 v=pos(w2)-P; float vv=dot(v,v), vn=dot(v,N)-.004-P.z*P.z*1.3e-5, w=max(r*r-vv,0.); s+=w*w*w*max(vn/(vv+.0008),0.); }
          gl_FragColor=vec4(max(0.,1.-s*k*5./(pow(r,6.)*float(MU))*r),-P.z,0.,1.); }`, { MU: 12, VU: 5 });
      this.mBor = pase({ t: tx(null), e: tx(V2()) }, `uniform sampler2D t; uniform vec2 e; void main(){ vec2 c=texture2D(t,u).rg; float s=c.r*.24, w=.24; for(int i=1;i<4;i++){ float q=i==1?.20:i==2?.12:.06; for(int k=0;k<2;k++){ vec2 a=texture2D(t,u+e*float(i)*1.5*(k==0?1.:-1.)).rg; float z=q*max(0.,1.-abs(a.g-c.g)*3.2/max(1.,c.g*.12)); s+=a.r*z; w+=z; } } gl_FragColor=vec4(s/w,c.g,0.,1.); }`);
      // brillo: se queda con lo muy claro, lo achica varias veces y lo vuelve a agrandar
      this.mCla = pase({ t: tx(null), px: tx(V2()), um: tx(.92) }, `uniform sampler2D t; uniform vec2 px; uniform float um; vec4 q(vec2 o){ vec3 c=min(texture2D(t,u+px*o).rgb,vec3(24.)); float l=max(c.r,max(c.g,c.b)), w=max(l-um,0.)/max(l,1e-4); c*=w; return vec4(c,1.)/(1.+max(c.r,max(c.g,c.b))); } void main(){ vec4 s=q(vec2(-.5,-.5))+q(vec2(.5,-.5))+q(vec2(-.5,.5))+q(vec2(.5,.5)); gl_FragColor=vec4(s.rgb/max(s.a,1e-4),1.); }`);
      this.mBaj = pase({ t: tx(null), px: tx(V2()) }, 'uniform sampler2D t; uniform vec2 px; vec3 q(float a,float b){ return texture2D(t,u+px*vec2(a,b)).rgb; } void main(){ vec3 c=q(0.,0.)*.125; c+=(q(-2.,2.)+q(2.,2.)+q(-2.,-2.)+q(2.,-2.))*.03125; c+=(q(0.,2.)+q(-2.,0.)+q(2.,0.)+q(0.,-2.))*.0625; c+=(q(-1.,1.)+q(1.,1.)+q(-1.,-1.)+q(1.,-1.))*.125; gl_FragColor=vec4(c,1.); }');
      this.mSub = pase({ t: tx(null), b: tx(null), px: tx(V2()), k: tx(.6) }, 'uniform sampler2D t; uniform sampler2D b; uniform vec2 px; uniform float k; vec3 q(float a,float c){ return texture2D(t,u+px*vec2(a,c)).rgb; } void main(){ vec3 c=q(0.,0.)*.25+(q(1.,0.)+q(-1.,0.)+q(0.,1.)+q(0.,-1.))*.125+(q(1.,1.)+q(-1.,1.)+q(1.,-1.)+q(-1.,-1.))*.0625; gl_FragColor=vec4(texture2D(b,u).rgb*k+c,1.); }');
      const FIN = `uniform sampler2D c; uniform sampler2D b; uniform sampler2D o; uniform float kb; uniform float ko; uniform float ex; uniform float ni; uniform vec2 px;
        vec3 neu(vec3 c){ const float S=.76; c*=ex; float x=min(c.r,min(c.g,c.b)); float of=x<.08?x-6.25*x*x:.04; c-=of; float p=max(c.r,max(c.g,c.b)); if(p<S) return c; float d=1.-S, n=1.-d*d/(p+d-S); c*=n/p; float g=1.-1./(.15*(p-n)+1.); return mix(c,vec3(n),g); }
        vec3 srg(vec3 v){ v=clamp(v,0.,1.); return mix(pow(v,vec3(.41666))*1.055-.055,v*12.92,vec3(lessThanEqual(v,vec3(.0031308)))); }`;
      this.mFin = pase({ c: tx(null), b: tx(null), o: tx(null), kb: tx(.3), ko: tx(.72), ex: tx(1), ni: tx(0), px: tx(V2()) }, FIN + `
        vec3 tom(vec2 q){ return srg(neu(texture2D(c,q).rgb)); }
        void main(){ vec4 q=texture2D(c,u); vec3 v=q.rgb;
          #ifdef AO
          { float l=max(v.r,max(v.g,v.b)); v*=mix(1.,texture2D(o,u).r,ko*(1.-smoothstep(.8,2.,l))); }
          #endif
          vec3 r=srg(neu(v));
          #ifdef NIT
          { vec3 e=srg(neu(q.rgb)), a=tom(u+vec2(0.,px.y)), d=tom(u-vec2(0.,px.y)), f=tom(u+vec2(px.x,0.)), g=tom(u-vec2(px.x,0.)); vec3 mi=min(e,min(min(a,d),min(f,g))), ma=max(e,max(max(a,d),max(f,g))); vec3 w=sqrt(clamp(min(mi,1.-ma)/max(ma,1e-4),0.,1.))*-ni; r+=((a+d+f+g)*w+e)/(1.+4.*w)-e; r=clamp(r,0.,1.); }
          #endif
          #ifdef BRI
          { vec3 z=texture2D(b,u).rgb*kb; r=srg(neu(v+z))+(r-srg(neu(v))); }
          #endif
          r+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.; gl_FragColor=vec4(r,q.a); }`);
      // promedio de varias pasadas, para las fotos
      this.mSum = pase({ t: tx(null), k: tx(1) }, 'uniform sampler2D t; uniform float k; void main(){ gl_FragColor=texture2D(t,u)*k; }'); this.mSum.blending = T.CustomBlending; this.mSum.blendEquation = T.AddEquation; this.mSum.blendSrc = this.mSum.blendDst = T.OneFactor; this.mSum.transparent = true;
      this.mCop = pase({ t: tx(null) }, 'uniform sampler2D t; void main(){ gl_FragColor=vec4(texture2D(t,u).rgb,1.); }');
    }
    // los efectos que se usan ahora, para prepararlos de antemano
    pases() { const G = this.G, l = []; if (this.directo) return l; if (G.ao) l.push([this.mAO, this.O1], [this.mBor, this.O2]); if (G.bri) l.push([this.mCla, this.B[0]], [this.mBaj, this.B[1] || this.B[0]], [this.mSub, this.Bs[0] || this.B[0]]); l.push([this.mFin, null]); return l; }
    quad(m, rt) { this.tri.material = m; this.R.setRenderTarget(rt); this.R.render(this.tri, this.cq); }
    ajusta(g) { const G = this.G, n = { ...G, ...g }; n.aa = Math.min(n.aa, this.maxAA); const cam = ['aa', 'ao', 'bri', 'ref', 'nit'].some(k => n[k] !== G[k]); this.G = n; if (n.ao) { const q = n.ao > 1 ? 20 : 12; if (this.mAO.defines.MU !== q) { this.mAO.defines.MU = q; this.mAO.defines.VU = n.ao > 1 ? 7 : 5; this.mAO.needsUpdate = true; } } const D = {}; if (n.ao) D.AO = 1; if (n.bri) D.BRI = 1; if (n.nit) D.NIT = 1; if (JSON.stringify(D) !== JSON.stringify(this.mFin.defines)) { this.mFin.defines = D; this.mFin.needsUpdate = true; } if (cam) this.hace(); }
    // hay que pasar por los efectos, o se puede dibujar directo
    get directo() { const G = this.G; return !G.bri && !G.ao && !G.nit && (this.lisa || !G.aa); }
    mide(w, h, pr) { const W = Math.max(8, Math.round(w * pr)), H = Math.max(8, Math.round(h * pr)); if (W === this.w && H === this.h && this.A) return; this.w = W; this.h = H; this.hace(); }
    tira() { for (const k of ['A', 'O1', 'O2', 'F', 'S']) { this[k]?.depthTexture?.dispose(); this[k]?.dispose(); this[k] = null; } for (const q of [...this.B || [], ...this.Bs || []]) q.dispose(); this.B = []; this.Bs = []; }
    hace() {
      this.tira(); const G = this.G, w = this.w, h = this.h, o = (a, b, x = {}) => new T.WebGLRenderTarget(Math.max(2, Math.round(a)), Math.max(2, Math.round(b)), { type: HF, depthBuffer: false, ...x });
      if (!this.directo) { this.A = o(w, h, { samples: G.aa, depthBuffer: true, ...(G.ao ? { depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) } : {}) }); }
      if (G.ao) { const k = G.ao > 1 && w * h < 2.6e6 ? 1 : 2; this.O1 = o(w / k, h / k, { format: T.RGFormat }); this.O2 = o(w / k, h / k, { format: T.RGFormat }); }
      if (G.bri) { const n = G.bri > 1 ? 7 : 5; let a = w / 2, b = h / 2; for (let i = 0; i < n && Math.min(a, b) > 6; i++) { this.B.push(o(a, b, this.f11)); a /= 2; b /= 2; } this.Bs = this.B.slice(0, -1).map(q => o(q.width, q.height, this.f11)); }
      if (G.ref) { const k = G.ref > 1 ? .75 : .5; this.F = o(Math.min(1600, w * k), Math.min(1600, h * k), { depthBuffer: true, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); }
    }
    // la escena vista desde abajo de la mesa, para que se refleje lo que está apoyado
    espejo() {
      const R = this.R, c = this.cam, e = this.camE, K = ESP.espK; K.value = 0; if (!this.F) return; const P = new T.Vector3().setFromMatrixPosition(c.matrixWorld); if (P.y < .15) return;
      const rot = new T.Matrix4().extractRotation(c.matrixWorld), n = new T.Vector3(0, 1, 0), v = P.clone().negate().reflect(n).negate(), m = new T.Vector3(0, 0, -1).applyMatrix4(rot).add(P).negate().reflect(n).negate(); e.position.copy(v); e.up.set(0, 1, 0).applyMatrix4(rot).reflect(n); e.lookAt(m); e.near = c.near; e.far = c.far; e.updateMatrixWorld(); e.projectionMatrix.copy(c.projectionMatrix);
      ESP.espM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(e.projectionMatrix).multiply(e.matrixWorldInverse);
      const pl = new T.Plane(n, -.002).applyMatrix4(e.matrixWorldInverse), cl = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), E = e.projectionMatrix.elements, q = new T.Vector4((Math.sign(cl.x) + E[8]) / E[0], (Math.sign(cl.y) + E[9]) / E[5], -1, (1 + E[10]) / E[14]); cl.multiplyScalar(2 / cl.dot(q)); E[2] = cl.x; E[6] = cl.y; E[10] = cl.z + 1; E[14] = cl.w; e.projectionMatrixInverse.copy(e.projectionMatrix).invert();
      this.fuera?.(true); R.setRenderTarget(this.F); R.render(this.s, e); this.fuera?.(false); ESP.espT.value = this.F.texture; K.value = 1; ESP.espL.value = this.G.ref > 1 ? 2.4 : 1.8;
    }
    // dibuja la escena completa; final es dónde queda (null = la pantalla)
    dibuja(final = null) {
      const R = this.R, G = this.G, c = this.cam; if (R.shadowMap.needsUpdate) this.antesSombra?.(); if (G.ref) { c.updateMatrixWorld(); this.espejo(); } else ESP.espK.value = 0;
      if (this.directo) { R.setRenderTarget(final); R.render(this.s, c); return; }
      R.setRenderTarget(this.A); R.render(this.s, c); const f = this.mFin.uniforms;
      if (G.ao) { const a = this.mAO.uniforms; a.d.value = this.A.depthTexture; a.pi.value.copy(c.projectionMatrixInverse); a.p.value.copy(c.projectionMatrix); a.px.value.set(1 / this.O1.width, 1 / this.O1.height); a.tam.value.set(this.A.width, this.A.height); this.quad(this.mAO, this.O1); const b = this.mBor.uniforms; b.t.value = this.O1.texture; b.e.value.set(1 / this.O1.width, 0); this.quad(this.mBor, this.O2); b.t.value = this.O2.texture; b.e.value.set(0, 1 / this.O1.height); this.quad(this.mBor, this.O1); f.o.value = this.O1.texture; }
      f.ko.value = .72; this.acaba(this.A.texture, final, this.umbral);
    }
    // brillo de las luces y paso final sobre una imagen ya hecha
    // um y kb: desde qué claridad hay resplandor y cuánto (la luz realista de día tiene zonas muy claras y grandes)
    acaba(img, final = null, um = .92, kb = this.fuerza) {
      const R = this.R, G = this.G, f = this.mFin.uniforms;
      if (G.bri) { const B = this.B, S = this.Bs, m = this.mCla.uniforms; m.t.value = img; m.um.value = um; m.px.value.set(1 / this.w, 1 / this.h); this.quad(this.mCla, B[0]); for (let i = 1; i < B.length; i++) { const u = this.mBaj.uniforms; u.t.value = B[i - 1].texture; u.px.value.set(1 / B[i - 1].width, 1 / B[i - 1].height); this.quad(this.mBaj, B[i]); } let q = B[B.length - 1]; for (let i = S.length - 1; i >= 0; i--) { const u = this.mSub.uniforms; u.t.value = q.texture; u.b.value = B[i].texture; u.px.value.set(1 / q.width, 1 / q.height); u.k.value = i ? .62 : .5; this.quad(this.mSub, S[i]); q = S[i]; } f.b.value = q.texture; f.kb.value = kb; }
      f.c.value = img; f.ex.value = R.toneMappingExposure; f.ni.value = G.nit * .16; f.px.value.set(1 / this.w, 1 / this.h); this.quad(this.mFin, final); R.setRenderTarget(null);
    }
    // foto con muchas pasadas: cada una corre la imagen menos de un píxel y mueve apenas la luz, y se promedian
    async pasadas(n, antes) {
      const o = { type: HF, depthBuffer: false }, S = new T.WebGLRenderTarget(this.w, this.h, o), P = new T.WebGLRenderTarget(this.w, this.h, { depthBuffer: false }), R = this.R, ac = R.autoClear; R.setRenderTarget(S); R.setClearColor(0, 0); R.clear();
      for (let i = 0; i < n; i++) { antes(i, n); this.dibuja(P); R.autoClear = false; this.mSum.uniforms.t.value = P.texture; this.mSum.uniforms.k.value = 1 / n; this.quad(this.mSum, S); R.autoClear = ac; if (i % 4 === 3) await new Promise(r => setTimeout(r)); }
      this.mCop.uniforms.t.value = S.texture; this.quad(this.mCop, null); R.setRenderTarget(null); return () => { S.dispose(); P.dispose(); };
    }
  };
}
