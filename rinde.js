// Cómo rinde la PC: cuadros por segundo en juegos, temperaturas y ruido. Todo es estimado.
// La potencia de cada placa de video es su resultado en 4K en las pruebas publicadas (RTX 5090 = 100); la de cada procesador, el de 1080p (Ryzen 7 9850X3D = 100).
// Con esos datos, 1/cuadros³ = 1/placa³ + 1/procesador³ reproduce los promedios publicados en 1080p y 1440p.
{
  const PC = window.PC, de = PC.de, mn = Math.min, mx = Math.max;
  const GP = [[/5090 D/, 97], [/5090/, 100], [/4090/, 79], [/5080/, 70], [/4080 SUPER/, 64], [/7900 XTX/, 63], [/5070 Ti/, 62], [/9070 XT/, 59.4], [/4070 Ti SUPER/, 55], [/7900 XT/, 54], [/9070 GRE/, 42], [/9070/, 52], [/5070/, 49], [/4070 SUPER/, 47], [/7900 GRE/, 43], [/7800 XT/, 40], [/4070/, 40], [/3080/, 38], [/5060 Ti/, 36.3], [/7700 XT/, 34], [/9060 XT/, 33], [/5060/, 29.5], [/3070/, 29], [/B580/, 28], [/6700 XT/, 27.5], [/4060/, 24], [/B570/, 23.5], [/A770/, 23], [/5050/, 22.5], [/7600/, 22], [/3060/, 20.5], [/6600|9050/, 16.5], [/2060/, 15.5], [/1660 SUPER/, 11.5], [/3050/, 10]];
  const CP = [[/9950X3D2|9850X3D/, 100], [/9800X3D/, 97], [/9950X3D/, 95.7], [/9900X3D/, 92], [/7800X3D/, 85.6], [/7950X3D/, 85], [/7600X3D/, 81], [/7500X3D/, 78], [/14900KS/, 80], [/14900K/, 78.2], [/270K/, 77.5], [/13900K/, 76.5], [/14700K/, 75], [/250K/, 73], [/9950X|9900X/, 72.5], [/9700X/, 72], [/285K|13700K/, 72], [/5800X3D|265K/, 70], [/14600K/, 69], [/9600X|7950X/, 68], [/13600K/, 67.5], [/7700X/, 67], [/9600|9500F|7900X|Ultra 7 265/, 66], [/7700|5700X3D|12900K/, 65], [/245K|7600X/, 64], [/7600|12700K/, 62], [/5500X3D/, 60], [/7500|Ultra 5 235/, 60], [/12600K/, 58], [/14400/, 56], [/225/, 55], [/13400/, 54], [/8700G|5950X|5900X/, 53], [/5800X/, 52], [/12400|8400F|8600G/, 50], [/5700X|5600X/, 49], [/5600G|5500/, 40], [/5600/, 48], [/14100/, 45], [/5700G|12100/, 42], [/3600/, 38]];
  const busca = (l, t, d) => (l.find(q => q[0].test(t)) || [0, d])[1];
  // potencia de un producto propio o que no está en la lista: se calcula con lo que consume
  PC.potGpu = e => !e ? 0 : busca(GP, e.modelo, mn(70, mx(8, (e.w || 200) * .17))) * (e.w > 600 ? 1.03 : 1);
  PC.potCpu = e => !e ? 0 : busca(CP, e.modelo, mn(75, 34 + (e.nu || 6) * 2.6));
  const integrada = c => !c?.igpu ? 0 : /8700G/.test(c.modelo) ? 4.6 : /8600G/.test(c.modelo) ? 3.9 : /5700G/.test(c.modelo) ? 2.6 : /5600G/.test(c.modelo) ? 2.4 : /Ultra/.test(c.modelo) ? 2 : .9;

  // k: cuadros en 4K con la placa más potente; c: tope que da el mejor procesador; v: memoria de video que pide en 1080p, 1440p y 4K
  const LIV = [3, 4, 5], MED = [6, 8, 10], PES = [8, 10, 13];
  PC.JUEGOS = [
    ['Fortnite', 'alto', 150, 340, MED], ['Counter-Strike 2', 'alto', 310, 640, LIV], ['Valorant', 'alto', 700, 900, LIV], ['League of Legends', 'muy alto', 620, 700, LIV], ['EA Sports FC 26', 'ultra', 250, 400, MED], ['Minecraft con shaders', 'alto', 190, 340, MED], ['GTA V Enhanced', 'muy alto', 150, 200, MED],
    ['Call of Duty: Black Ops', 'extremo', 135, 330, PES], ['Battlefield 6', 'ultra', 122, 320, PES], ['Red Dead Redemption 2', 'ultra', 140, 215, MED], ['Forza Horizon 5', 'extremo', 165, 270, MED], ["Baldur's Gate 3", 'ultra', 160, 215, MED], ['Cyberpunk 2077', 'ultra', 90, 245, PES], ['Hogwarts Legacy', 'ultra', 104, 185, PES], ['Monster Hunter Wilds', 'ultra', 78, 175, PES], ['Black Myth: Wukong', 'máximo', 62, 190, PES]
  ].map(([n, cal, k, c, v]) => ({ n, cal, k, c, v }));
  PC.RESOL = { 1080: [1920, 1080], 1440: [2560, 1440], 2160: [3840, 2160] };
  const junta = (g, c) => (g ** -3 + c ** -3) ** (-1 / 3), PX4 = 3840 * 2160;
  // cuadros de un juego. ayuda: DLSS o FSR en calidad
  PC.cuadros = (j, gp, cp, w, h, vram = 16, ayuda = false) => {
    if (!gp || !cp) return null; const px = w * h, i = px < 2.6e6 ? 0 : px < 6e6 ? 1 : 2, falta = vram < j.v[i] ? (vram / j.v[i]) ** 1.3 : 1, g = j.k * gp / 100 * (PX4 / px) ** .72 * falta * (ayuda ? [1.2, 1.32, 1.45][i] : 1), c = j.c * (cp / 100) ** 1.1; return { fps: junta(g, c), g, c, falta };
  };
  PC.rinde = (S, { res, ayuda } = {}) => {
    const v = de(S, S.gpu), c = de(S, S.cpu), m = de(S, S.mon[0]), gp = v ? PC.potGpu(v) : integrada(c), cp = PC.potCpu(c) * (S.ram?.n === 1 ? .88 : 1) * (PC.gb(S) < 16 ? .93 : 1), mr = (m?.res || '').match(/(\d+)\D+(\d+)/), [w, h] = PC.RESOL[res] || (mr ? [+mr[1], +mr[2]] : PC.RESOL[1080]), vr = v ? parseInt(v.vram) || 8 : 4, l = PC.JUEGOS.map(j => ({ ...j, ...PC.cuadros(j, gp, cp, w, h, vr, ayuda) }));
    if (!gp || !cp || !S.ram?.m) return { l: [], falta: !c ? 'el procesador' : !S.ram?.m ? 'la memoria' : 'una placa de video', w, h, hz: m?.hz || 60 };
    const cpu = l.filter(q => q.c < q.g * .72).length, gpu = l.filter(q => q.g < q.c * .72).length, corta = l.filter(q => q.falta < .97).length, med = l.reduce((a, q) => a + Math.log(q.fps), 0) / l.length; return { l, w, h, hz: m?.hz || 60, gp, cp, cpu, gpu, corta, vr, med: Math.exp(med), sola: !v };
  };

  // ---------- aire, temperaturas y ruido (con 22 grados en el cuarto)
  const RUI = { noctua: 19, chromax: 19, silent: 18, arctic: 21, arcticB: 21, redux: 20, basico: 24, basicoB: 24 }, LUGE = { fre: 1, lat: 1, inf: 1 }, sumaDB = l => l.length ? 10 * Math.log10(l.reduce((a, q) => a + 10 ** (q / 10), 0)) : 0;
  PC.aire = S => {
    const g = de(S, S.gab), c = de(S, S.cpu), k = de(S, S.cool), v = de(S, S.gpu), w = de(S, S.fan?.m), pu = PC.ventPuestos(S), rp = PC.radPos(S), nr = k?.tipo === 'aio' && rp ? Math.round(k.rad / 120) : 0, loop = !!k?.arte?.loop, tv = (w?.arte?.v || 'basico').split('|')[0], buen = RUI[tv] && RUI[tv] < 22 ? 1.1 : 1, cfm = 38 * buen, cr = 26;
    let en = 0, sa = 0, nEn = 0, nSa = 0; for (const [l, n] of Object.entries(pu)) if (LUGE[l]) { en += n * cfm; nEn += n; } else { sa += n * cfm; nSa += n; } if (nr) if (LUGE[rp]) { en += nr * cr; nEn += nr; } else { sa += nr * cr; nSa += nr; }
    const pasa = /malla/.test(g?.arte?.fre || '') ? 20 : g?.arte?.abierto ? 160 : 10, q = .75 * mx(en, sa) + .35 * mn(en, sa) + pasa, afuera = nr && !LUGE[rp], calor = (pc, pg) => pc * (afuera ? .15 : 1) + pg * (loop && afuera && k.arte.loop.gpu ? .15 : 1) + 40, caja = (pc, pg) => 30 * (1 - Math.exp(-1.76 * .85 * calor(pc, pg) / q / 30)); // cuando se calienta mucho, el aire sube y sale solo
    const pj = (c?.max || 0) * .45, pg = (v?.w || 0) * .95, cap = k?.cap || 60, vol = v ? mx(6e5, (v.l || 250) * (v.h || 120) * (v.t || 40)) : 0, liq = v && (v.arte?.est === 'liquida' || loop && k.arte.loop.gpu), x = v ? pg * .176 * (1.5e6 / vol) ** .88 : 0;
    const tc = (p, d) => mn(100, 22 + d * (nr && LUGE[rp] ? .2 : 1) + 22 * (p / 120) ** .4 + 42 * p / cap), dj = caja(pj, pg), dt = caja(c?.max || 0, 0), tg = v ? liq ? 22 + dj * .3 + pg * .06 : mn(92, 22 + dj + 44 * (x / 44) ** .35) : 0;
    const db = [16]; for (const n of Object.values(pu)) for (let i = 0; i < n; i++) db.push((RUI[tv] ?? 23) + mn(4, dj * .25)); for (let i = 0; i < nr; i++) db.push(25); if (nr) db.push(20); if (k && !nr) db.push(k.fabrica ? 33 : k.h < 80 ? 30 : /noctua|chromax|silent/.test(k.arte?.vent || '') ? 21 : 26); if (v) db.push(liq ? 25 : mx(25, 31 + 22 * Math.log10(mx(.3, x / 44)))); const ru = sumaDB(db);
    const o = { en: Math.round(en), sa: Math.round(sa), nEn, nSa, caja: 22 + dj, cpu: c && k ? tc(pj, dj) : null, cpuMax: c && k ? tc(c.max, dt) : null, gpu: v ? tg : null, ruido: ru, consejos: [] }, di = (t, d, arr) => o.consejos.push({ t, d, arr }), mV = PC.ventMax(S);
    o.suena = ru < 29 ? 'Casi no se escucha' : ru < 34 ? 'Como una biblioteca' : ru < 38 ? 'Como una charla en voz baja' : ru < 42 ? 'Como una heladera grande' : 'Se hace notar'; if (!g || !c) return o;
    if (!nSa && !g.arte?.abierto) di('No hay nada que saque el aire caliente', 'Con uno atrás alcanza para que circule.', mV.tra ? { fan: { tra: 1 } } : mV.sup ? { fan: { sup: mn(2, mV.sup) } } : null); if (!nEn && !g.arte?.abierto) { const l = ['fre', 'inf', 'lat'].find(q => mV[q]); di('Falta que entre aire fresco', 'Los de adelante o abajo traen aire frío para la placa de video.', l ? { fan: { [l]: mn(2, mV[l]) } } : null); }
    if (nEn && nSa && sa > en * 1.5) di('Sale más aire del que entra', 'El gabinete aspira por las rendijas y junta polvo. Conviene sumar uno que traiga aire.', (l => l ? { fan: { [l]: mn(mV[l], pu[l] + 1) } } : null)(['fre', 'inf', 'lat'].find(q => mV[q] > pu[q]))); else if (en > sa * 1.05 && nSa) o.presion = 'Entra más aire del que sale: así junta menos polvo.';
    if (o.caja > 34) di('Adentro se junta calor', `Jugando, el aire del gabinete llega a unos ${Math.round(o.caja)} grados.`); if (rp === 'fre' && v?.w > 250) di('El radiador de adelante calienta el aire que entra', 'La placa de video recibe ese aire. Arriba o al costado queda mejor.', PC.radLugares(S).includes('sup') ? { rad: 'sup' } : null); if (o.cpuMax >= 95) di('El procesador llega a su límite de calor en trabajos pesados', 'No se rompe, pero baja un poco la velocidad. Jugando no pasa.'); if (o.gpu > 80) di('La placa de video trabaja caliente', 'Le ayuda más aire desde abajo o adelante.'); return o;
  };
  PC.ponAire = (S, a) => { if (!a) return; if (a.fan) { S.fan.m ||= 'w-p12'; Object.assign(S.fan, a.fan); } if (a.rad) S.radPos = a.rad; };
}
