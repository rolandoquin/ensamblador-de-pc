// Productos de la versión 1.2: sillas.
{
  const PC = window.PC, C = PC.CATALOGO, co = (k, t) => [k, 'color', t], op = (k, t, o) => [k, 'op', t, o], tx = (k, t, n) => [k, 'texto', t, n];
  const i = PC.CATS.findIndex(c => c[0] === 'pis'); PC.CATS.splice(i, 0, ['sil', 'Sillas', 'ado']);
  const MAT = op('t', 'Material', { cuero: 'Cuerina', mate: 'Gamuza', tela: 'Tela', bucle: 'Bucle' }), BU = [co('c1', 'Tapizado'), co('hilo', 'Costuras'), MAT], RE = [co('c1', 'Armazón'), co('c2', 'Malla')], RB = [co('c1', 'Armazón'), co('c2', 'Malla'), co('ca', 'Asiento')], OF = [co('c1', 'Tapizado'), co('c2', 'Armazón'), MAT];
  const s = (id, marca, modelo, f, o, ed, med, ex = {}) => ({ cat: 'sil', id: 'z-' + id, marca, modelo, f, op: o, ed, va: 's', fijo: 1, pref: [.10, 780], g0: 214, med, ...ex });
  const B = [740, 760, 1330], R = [720, 700, 1130], RC = [720, 700, 1290], L = [
    s('titan', 'Secretlab', 'Titan Evo Stealth', 'butaca', { corte: 'recta', t: 'cuero', c1: '#18191c', hilo: '#45474d', base: 'alu', lujo: 1 }, BU, B),
    s('titanb', 'Secretlab', 'Titan Evo Frost Blue', 'butaca', { corte: 'recta', t: 'tela', c1: '#8aa3bd', hilo: '#d3deea', cc: '#7b94ae', base: 'alu', lujo: 1 }, BU, B),
    s('titanr', 'Secretlab', 'Titan Evo Plush Pink', 'butaca', { corte: 'recta', t: 'tela', c1: '#d79aab', hilo: '#f3dbe2', cc: '#c98a9c', base: 'alu', lujo: 1 }, BU, B),
    s('titanw', 'Secretlab', 'Titan Evo Arctic White', 'butaca', { corte: 'recta', t: 'tela', c1: '#e4e2dc', hilo: '#b8b3a6', cc: '#dbd8d1', base: 'alu', lujo: 1 }, BU, B),
    s('iskur', 'Razer', 'Iskur V2', 'butaca', { corte: 'angular', t: 'cuero', c1: '#17181a', hilo: '#44d62c', rombos: 1, aro: '#2c7a20' }, BU, B),
    s('iskurx', 'Razer', 'Iskur V2 X', 'butaca', { corte: 'recta', t: 'tela', c1: '#8f9296', hilo: '#44d62c', cab: 0, aro: '#2c7a20' }, BU, B),
    s('hero', 'noblechairs', 'Hero', 'butaca', { corte: 'ala', t: 'cuero', c1: '#17181b', hilo: '#dcdcd8', lum: 1, base: 'alu', lujo: 1 }, BU, B),
    s('heroj', 'noblechairs', 'Hero Java', 'butaca', { corte: 'ala', t: 'mate', c1: '#5c4030', hilo: '#caa67a', lum: 1, base: 'alu', lujo: 1 }, BU, B),
    s('kaiser', 'AndaSeat', 'Kaiser 4', 'butaca', { corte: 'recta', t: 'mate', c1: '#24262b', hilo: '#8d9299', base: 'alu' }, BU, B),
    s('tc500', 'Corsair', 'TC500 Luxe Sherwood', 'butaca', { corte: 'recta', t: 'tela', c1: '#46574a', hilo: '#a9bda9', cc: '#3b4a3f', base: 'plata' }, BU, B),
    s('craft', 'DXRacer', 'Craft', 'butaca', { corte: 'ala', dos: 1, t: 'cuero', c1: '#1a1b1f', c2: '#2f6bd6', hilo: '#2f6bd6', lum: 1 }, [co('c1', 'Tapizado'), co('c2', 'Costados'), co('hilo', 'Costuras'), MAT], B),
    s('destrier', 'ASUS', 'ROG Destrier Ergo', 'sillaRed', { alta: 1, cab: 'malla', c1: '#24262b', c2: '#34373d', aro: '#d2243c' }, RE, RC),
    s('aeron', 'Herman Miller', 'Aeron Graphite', 'sillaRed', { tipo: 'aeron', c1: '#26272b', c2: '#34363a', fuelle: 0 }, RE, R),
    s('aeronm', 'Herman Miller', 'Aeron Mineral', 'sillaRed', { tipo: 'aeron', c1: '#cfcbc2', c2: '#b9b4a9', base: 'plata', fuelle: 0, cb: '#8b887f' }, RE, R),
    s('vantum', 'Herman Miller', 'Vantum Polar', 'sillaRed', { cab: 'malla', c1: '#e4e3df', c2: '#c9c8c3', cb: '#3a3c40', aro: '#d8472b' }, RE, RC),
    s('embody', 'Herman Miller', 'Embody para Logitech G', 'sillaOfi', { tipo: 'embody', t: 'tela', c1: '#1b1d21', c2: '#26282d', c3: '#2f97dd', base: 'plata' }, OF, R),
    s('refine', 'Fractal Design', 'Refine Mesh Light', 'sillaRed', { cab: 'malla', c1: '#cfcdc6', c2: '#aeaca5', base: 'plata', cb: '#5a5b5c' }, RE, RC),
    s('doro', 'Sihoo', 'Doro C300', 'sillaRed', { alta: 1, cab: 'malla', c1: '#2b2d32', c2: '#4a4d54' }, RE, RC),
    s('doros', 'Sihoo', 'Doro S300 blanca', 'sillaRed', { alta: 1, cab: 'malla', c1: '#e6e7e8', c2: '#b7babd', cb: '#6d7075', base: 'plata' }, RE, RC),
    s('flexi', 'FlexiSpot', 'C7', 'sillaRed', { cab: 'malla', asiento: 'blando', c1: '#33363b', c2: '#5b5f66', ca: '#3f4248' }, RB, RC),
    s('markus', 'IKEA', 'Markus', 'sillaRed', { alta: 1, cab: 'blando', asiento: 'blando', t: 'tela', c1: '#1d1e21', c2: '#2e3034', ca: '#3a3c41', cc: '#3a3c41' }, RB, RC),
    s('jarv', 'IKEA', 'Järvfjället', 'sillaRed', { cab: 'blando', asiento: 'blando', t: 'tela', c1: '#232427', c2: '#54575c', ca: '#7a7468', cc: '#7a7468' }, RB, RC),
    s('match', 'IKEA', 'Matchspel', 'sillaRed', { cab: 'blando', asiento: 'blando', t: 'mate', c1: '#17181b', c2: '#2a2c30', ca: '#1f2024', cc: '#1f2024' }, RB, RC),
    s('gesture', 'Steelcase', 'Gesture', 'sillaOfi', { t: 'tela', c1: '#4b6270', c2: '#2a2c30' }, OF, R),
    s('leap', 'Steelcase', 'Leap', 'sillaOfi', { t: 'tela', c1: '#2c2e33', c2: '#1d1e21', base: 'plata' }, OF, R),
    s('gcab', 'Steelcase', 'Gesture con cabezal', 'sillaOfi', { t: 'cuero', c1: '#7a4b2e', c2: '#232427', cab: 1, base: 'plata' }, OF, RC),
    s('ea117', 'Vitra', 'Aluminium Chair EA 117', 'sillaAlu', { c1: '#1d1e20' }, [co('c1', 'Cuero')], [600, 640, 960]),
    s('ea119', 'Vitra', 'Aluminium Chair EA 119', 'sillaAlu', { alta: 1, c1: '#7b4a2b' }, [co('c1', 'Cuero')], [600, 640, 1120]),
    s('ch24', 'Carl Hansen', 'CH24 Wishbone', 'sillaMad', { mad: 'roble', c1: '#d8c7a2' }, [op('mad', 'Madera', { roble: 'Roble', nogal: 'Nogal', negro: 'Negra', haya: 'Haya' }), co('c1', 'Cordón')], [560, 520, 760]),
    s('dsw', 'Vitra', 'Eames DSW', 'sillaCas', { c1: '#e9e6de', mad: 'haya' }, [co('c1', 'Cáscara')], [520, 540, 810]),
    s('pscc', 'Vitra', 'Eames PSCC con ruedas', 'sillaCas', { c1: '#d8a23a', ruedas: 1, base: 'plata', cojin: 1, c2: '#8f8a7d' }, [co('c1', 'Cáscara'), co('c2', 'Almohadón')], [600, 600, 820]),
    s('capisco', 'HÅG', 'Capisco', 'sillaMon', { t: 'tela', c1: '#3f5468', base: 'plata' }, [co('c1', 'Tapizado'), co('c2', 'Armazón')], [520, 620, 970]),
    s('pelota', '', 'Pelota para sentarse', 'sillaPel', { c1: '#6d8794' }, [co('c1', 'Tela'), co('c2', 'Aro')], [604, 604, 654])
  ];
  for (const e of L) { PC.MEDADO[e.id.slice(2)] = e.med; delete e.med; C.push(e); }
  // las dos de antes pasan a este grupo
  for (const id of ['z-sil', 'z-silm']) { const e = PC.porId[id]; e.cat = 'sil'; e.pref = [.10, 780]; e.g0 = 214; } PC.MEDADO.sil = B; PC.MEDADO.silm = R;
  PC.porId = Object.fromEntries(C.map(e => [e.id, e]));
}
