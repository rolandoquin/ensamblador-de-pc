// El tiempo por la ventana: lluvia con gotas en el vidrio, tormenta y nieve. También la hora del cuarto según el reloj.
{
  const PC = window.PC, T = window.THREE, P = PC.Escena.prototype, W = 2048, H = 1024, Y0 = H / 2, E = .01;
  PC.CLIMAS = { '': 'Despejado', lluvia: 'Lluvia', tormenta: 'Tormenta', nieve: 'Nieve' };
  // qué tiempo se ve: en un cuarto vacío o en el espacio no llueve
  PC.clima = S => { const d = PC.CUARTOS?.[S.cuarto]; if (!S.clima || !PC.CLIMAS[S.clima] || S.cuarto === 'vacio' || !d) return ''; return (S.vista && S.vista !== 'auto' ? S.vista : d.vista) === 'espacio' ? '' : S.clima; };
  // cuánto baja la luz de afuera de día, al atardecer y de noche
  PC.CLIMAK = { lluvia: { luz: [.50, .46, .85], sol: [.025, .03, .3], dir: [.42, .42, .9], amb: .76 }, tormenta: { luz: [.32, .32, .7], sol: [.012, .015, .2], dir: [.27, .30, .85], amb: .60 }, nieve: { luz: [.86, .82, 1.5], sol: [.06, .07, .6], dir: [.70, .72, 1.15], amb: .94 } };
  // hora del cuarto según el reloj del aparato. En el sur el verano es en diciembre
  PC.horaReloj = (d = new Date()) => { let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* sin zona */ } const sur = /Argentina|Buenos_Aires|Montevideo|Santiago|Asuncion|Sao_Paulo|La_Paz|Lima|Australia|Auckland|Johannesburg|Punta_Arenas/.test(z), k = Math.cos((d.getMonth() + d.getDate() / 30 - (sur ? 11.7 : 5.7)) / 12 * 2 * Math.PI) * (sur ? 1.1 : 1.5), sale = 6.8 - k, cae = 19.1 + k, h = d.getHours() + d.getMinutes() / 60; return h > sale + .7 && h < cae - .9 ? 0 : h > sale - .4 && h < cae + .35 ? 1 : 2; };

  // para el modo realista, que calcula una imagen quieta: la misma vista con el agua o los copos ya dibujados
  let moj = null;
  PC.vistaMojada = (t, h, cl) => {
    const k = t + h + cl; if (moj?.k === k) return moj.tx; const c = PC.tex.lienzo(W, H), x = c.getContext('2d'), az = PC.rnd(17), b = [1, .8, .42][h], base = PC.tex.ya.vista(t, h, cl).col.image; x.drawImage(base, 0, 0); x.lineCap = 'round';
    if (cl === 'nieve') for (let i = 0; i < 2300; i++) { const px = az() * W, py = az() * H, r = .7 + az() ** 4 * 7, a = (r > 3.5 ? .45 : .85) * b + .06, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(250,252,255,${a})`); g.addColorStop(r > 3.5 ? .35 : .6, `rgba(250,252,255,${a * .8})`); g.addColorStop(1, 'rgba(250,252,255,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
    else {
      for (let i = 0; i < 2600; i++) { const px = az() * W, py = az() * H, l = 16 + az() * 60, a = (.07 + az() * .22) * b; x.strokeStyle = `rgba(220,232,244,${a})`; x.lineWidth = .6 + az() * .9; x.beginPath(); x.moveTo(px, py); x.lineTo(px - l * .05, py + l); x.stroke(); }
      const gota = (px, py, r) => { x.save(); x.beginPath(); x.ellipse(px, py, r * .86, r, 0, 0, 7); x.clip(); x.translate(px, py); x.scale(1, -1); const s = 46, u = Math.max(0, Math.min(W - s * 2, px - s)), v = Math.max(0, Math.min(H - s * 2, py - s)); x.drawImage(base, u, v, s * 2, s * 2, -r, -r, r * 2, r * 2); x.restore(); const g = x.createLinearGradient(0, py - r, 0, py + r); g.addColorStop(0, `rgba(8,12,18,${.42 * (.5 + b * .5)})`); g.addColorStop(.55, 'rgba(8,12,18,0)'); g.addColorStop(1, `rgba(255,255,255,${.30 * b + .06})`); x.fillStyle = g; x.beginPath(); x.ellipse(px, py, r * .86, r, 0, 0, 7); x.fill(); if (r > 2) { x.fillStyle = `rgba(255,255,255,${.75 * b + .1})`; x.beginPath(); x.arc(px - r * .28, py - r * .36, r * .16, 0, 7); x.fill(); } };
      for (let i = 0; i < 70; i++) { let px = az() * W, py = az() * H * .8; const l = 60 + az() * 210, r = 3 + az() * 2.6; x.strokeStyle = `rgba(214,226,238,${.10 * b + .02})`; x.lineWidth = r * .9; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < l; j += 9) { px += (az() - .5) * 1.8; x.lineTo(px, py + j); if (az() < .28) gota(px + (az() - .5) * 2, py + j, .8 + az() * 1.1); } x.stroke(); gota(px, py + l, r); }
      for (let i = 0; i < 1500; i++) gota(az() * W, az() * H, .8 + az() ** 3 * 4.4);
    }
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; tx.wrapS = T.MirroredRepeatWrapping; moj?.tx.dispose(); moj = { k, tx }; return tx;
  };

  // ---------- el vidrio: gotas quietas, gotas que resbalan, cortina de agua y copos. Solo se suma cuando hace falta
  const CL = { clT: { value: 0 }, clK: { value: new T.Vector4() } }; Object.assign(PC.VI, CL);
  const FUN = `
uniform float clT; uniform vec4 clK; // lluvia, nieve, destello y claridad de afuera
float clR(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
// gotas quietas: aparecen, crecen y se secan. Devuelve hacia dónde desvía y cuánto tapa
vec3 clQuieta(vec2 p,float e,float t){ vec2 c=p*e,i=floor(c),f=fract(c)-.5; float a=clR(i),b=clR(i+7.3),s=clR(i+19.1),v=fract(t*.045+a); v=smoothstep(0.,.07,v)*smoothstep(1.,.75,v); float r=(.09+.24*a*a)*v; vec2 d=f-(vec2(b,s)-.5)*.5; float m=smoothstep(r,r*.66,length(d*vec2(1.,.84)))*step(.30,s)*step(.001,r); return vec3(d/max(r,.001)*m,m); }
// gotas que resbalan: avanzan a los tirones y dejan una estela con gotitas
vec3 clCae(vec2 p,vec2 c,float t){ float k=floor(p.x/c.x),a=clR(vec2(k,3.7)),y=p.y/c.y+t*(.07+.13*a)+a*9.,j=floor(y),r=clR(vec2(k,j)),s=clR(vec2(j,k+5.)); vec2 f=vec2(fract(p.x/c.x)-.5,fract(y)); float fa=t*.9*(.5+r)+s*6.28,py=.30+.10*sin(fa+sin(fa)*.9),x=((s-.5)*.44+.07*sin(p.y*1.7+r*6.28))*c.x,ra=.045+.055*r,si=step(.38,r); vec2 d=vec2(f.x*c.x-x,(f.y-py)*c.y); float m=smoothstep(ra,ra*.66,length(d*vec2(1.,d.y>0.?.52:.86))),es=smoothstep(ra*.62,ra*.18,abs(d.x))*step(0.,d.y)*(1.-smoothstep(.1,.62,f.y-py)); float q=(fract(f.y*c.y*3.1+s)-.5)/3.1,g=smoothstep(.040,.022,length(vec2(d.x,q)))*step(ra,d.y)*(1.-smoothstep(.05,.6,f.y-py)); return si*(vec3(d/ra*m,m)+vec3(d.x/ra*es*.45,0.,es*.22)+vec3(d.x/.04*g,q/.04*g,g)); }
vec3 clVidrio(vec2 q,vec2 p,sampler2D te){ vec3 g=vec3(0.); if(clK.x>0.){ float px=length(fwidth(p)),fa=1.-smoothstep(.05,.20,px); g=clQuieta(p,3.1,clT)+clQuieta(p+vec2(11.3,4.1),5.3,clT*1.3)*.8+clCae(p,vec2(.52,3.1),clT*.9)+clCae(p+vec2(4.7,1.9),vec2(.83,4.7),clT*.7); g*=fa; g.z=min(g.z,1.); }
  vec3 o=textureLod(te,q-g.xy*vec2(.09,.20),0.).rgb;
  if(clK.x>0.){ for(int i=0;i<3;i++){ float e=float(i); vec2 r=vec2(q.x+q.y*.035*(1.+e*.4),q.y)*vec2(560.+330.*e,3.6+1.9*e); float k=floor(r.x),a=clR(vec2(k,e+1.)),y=fract(r.y+clT*(2.5+1.2*a)+a*7.); o+=smoothstep(0.,.02,y)*smoothstep(.16+.16*a,.03,y)*smoothstep(.5,.1,abs(fract(r.x)-.5))*step(.66,a)*vec3(.84,.92,1.)*clK.w*(.21-.045*e)*(.5+a*.6); }
    o*=1.-g.z*(.10+.34*smoothstep(-.3,1.,g.y)); o+=g.z*(.10*smoothstep(.2,-.9,g.y)+.30*smoothstep(.80,.98,dot(normalize(vec3(g.xy,.55)),vec3(-.36,.70,.62))))*clK.w; }
  if(clK.y>0.) for(int i=0;i<5;i++){ float e=float(i),s=15.+9.*e; vec2 r=q*vec2(s*2.,s); r.y+=clT*(.95+.10*e); r.x+=sin(clT*.45+e*2.1+r.y*.35)*.55+e*3.7; vec2 k=floor(r),f=fract(r)-.5; float a=clR(k+e*17.),b=clR(k+3.1+e*5.),ra=.055+.085*a*a; o=mix(o,vec3(.97,.985,1.)*clK.w,smoothstep(ra,ra*.3,length(f-(vec2(a,b)-.5)*.62))*step(.22,b)*(.95-.13*e)); }
  return o+clK.z*vec3(.62,.74,1.)*(.18+.82*smoothstep(.42,.9,q.y)); }`;
  const m0 = PC.matVista; let puesto = 0; const prepara = m => { if (puesto) return m; puesto = 1; const an = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { an(s, r); if (!m.userData.clima) return; const a = 'totalEmissiveRadiance+=textureLod(viT,q,0.).rgb*viK;'; if (!s.fragmentShader.includes(a)) return; s.fragmentShader = s.fragmentShader.replace('uniform sampler2D viT;', 'uniform sampler2D viT;' + FUN).replace(a, 'totalEmissiveRadiance+=clVidrio(q,vec2(dot(vViP,t),vViP.y),viT)*viK;'); }; m.customProgramCacheKey = () => 'vista' + (m.userData.clima ? 'Clima' : ''); return m; };
  PC.matVista = () => prepara(m0());

  // ---------- escena
  const amb = P.ambiente, fr = new T.Frustum(), mx = new T.Matrix4(), quieto = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
  Object.assign(P, {
    ambiente(S) { const cl = this.cl = PC.clima(S), m = PC.matVista(), si = !!cl; if (!!m.userData.clima !== si) { m.userData.clima = si; m.needsUpdate = true; } amb.call(this, S); const h = this.hora; CL.clK.value.set(cl === 'lluvia' || cl === 'tormenta' ? 1 : 0, cl === 'nieve' ? 1 : 0, 0, [.62, .5, .19][h]); PC.fondoSon?.({ lluvia: cl === 'lluvia' ? .7 : cl === 'tormenta' ? 1 : 0, pc: S.on ? PC.aire?.(S).ruido || 30 : 0 }); if (!this.rayo0) this.rayo0 = 0; },
    // mueve el agua o los copos solo si la ventana está a la vista
    cuadroClima(t, dt) {
      if (!this.cl || !this.cu?.vis.length || this.real) return; this.cam.updateMatrixWorld(); fr.setFromProjectionMatrix(mx.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse)); const ve = this.cu.vis.some(v => { let o = v; while (o) { if (!o.visible) return false; o = o.parent; } return fr.intersectsObject(v); });
      if (this.cl === 'tormenta') { this.rayoT = (this.rayoT ?? 5) - dt; if (this.rayoT < 0) { this.rayoT = 9 + Math.random() * 14; this.rayo0 = t; PC.trueno?.(500 + Math.random() * 1800); } const s = (t - this.rayo0) / 1000, k = this.rayo0 && s < .9 ? Math.exp(-s * 7) + .7 * Math.exp(-(((s - .26) / .07) ** 2)) : 0; CL.clK.value.z = k * [.35, .5, .75][this.hora || 0]; }
      if (!ve) return; CL.clT.value = (CL.clT.value + dt) % 3600; this.sucio = Math.max(this.sucio, 1);
    },
    quietoClima: quieto
  });
}
