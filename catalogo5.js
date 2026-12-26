// Productos de la versión 1.3: lo que salió hasta diciembre de 2026. ap:1 = alguna medida es aproximada.
{
  const PC = window.PC, C = PC.CATALOGO, pon = (cat, l) => l.forEach(e => C.push({ cat, ...e })), TODOS = ['AM4', 'AM5', 'LGA1700', 'LGA1851'], N26 = { an: 2026 }, IN = 'Inalámbrico', AT = ['ATX', 'mATX', 'ITX'], FT = ['E-ATX', ...AT];

  // ---- procesadores
  const cpu = (id, modelo, zoc, base, turbo, tdp, max, igpu, bios, ex = {}) => ({ id: 'c-' + id, marca: 'AMD', modelo, zoc, nu: 6, hi: 12, base, turbo, tdp, max, igpu, bios, ...ex });
  pon('cpu', [
    cpu('7500x3d', 'Ryzen 5 7500X3D', 'AM5', 4, 4.5, 65, 88, 1, undefined, { nota: 'El más barato con memoria 3D para AM5', url: 'https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-5-7500x3d.html' }),
    cpu('7500', 'Ryzen 5 7500', 'AM5', 3.7, 5, 65, 88, 1, undefined, { ...N26, nota: 'Salió en septiembre de 2026', url: 'https://www.techspot.com/news/113813-amd-launches-99-ryzen-5-5500f-am4-new.html' }),
    cpu('5500x3d', 'Ryzen 5 5500X3D', 'AM4', 3, 4, 105, 142, 0, ['B550'], { nota: 'Memoria 3D para placas AM4', url: 'https://www.techspot.com/specs/cpu/323755-amd-ryzen-5-5500x3d.html' }),
    cpu('5500f', 'Ryzen 5 5500F', 'AM4', 3, 4.4, 65, 88, 0, undefined, { ...N26, nota: 'El más barato de 2026', url: 'https://wccftech.com/amd-ryzen-5-7500-189-usd-ryzen-5-5500f-99-usd-official-prices/' })
  ]);

  // ---- placas madre
  const rog = { est: 'corte', lema: 'ROG', luz: 1, metal: '#2b2d33', tapa: '#16171b', acento: '#9aa3b8', chip: 'ROG' }, mb = (id, modelo, forma, m2, arte, ex) => ({ id: 'b-' + id, marca: 'ASUS', modelo, forma, zoc: 'AM5', serie: 'X870', ram: 'DDR5', nr: 4, m2, g5: 1, sata: 4, arte, ap: 1, an: 2026, ...ex });
  pon('mb', [
    mb('glacial', 'ROG Crosshair X870E Glacial', 'E-ATX', 7, { ...rog, metal: '#e6e9ea', tapa: '#d9dddf', acento: '#8fa3b5', pcb: '#eceeef', ran: '#e3e6e8', sub: 'GLACIAL', pantalla: 'temp' }, { nota: 'Toda blanca, con pantalla de 5 pulgadas', url: 'https://www.tomshardware.com/pc-components/motherboards/asus-rog-crosshair-x870e-glacial-motherboard-review' }),
    mb('dhero', 'ROG Crosshair X870E Dark Hero', 'ATX', 5, { ...rog, metal: '#1d1e22', tapa: '#0f1012', acento: '#6d737c', sub: 'DARK HERO' }, { url: 'https://www.tomshardware.com/pc-components/motherboards/asus-rog-crosshair-x870e-dark-hero-motherboard-review' })
  ]);

  // ---- refrigeración
  const aio = (id, marca, modelo, rad, lr, tr, cap, arte, ex = {}) => ({ id: 'r-' + id, marca, modelo, tipo: 'aio', rad, lr, tr, cap, zoc: TODOS, arte, ap: 1, ...ex });
  pon('cool', [
    aio('nl36', 'Noctua', 'NL-LC1-36', 360, 400, 30, 320, { forma: 'sobria', lema: 'noctua', alto: 66, vent: 'noctua' }, { ...N26, nota: 'La primera líquida de Noctua, muy callada', url: 'https://www.tomshardware.com/pc-components/liquid-cooling/noctua-nl-lc1-36-review' }),
    aio('nl24', 'Noctua', 'NL-LC1-24', 240, 280, 30, 250, { forma: 'sobria', lema: 'noctua', alto: 66, vent: 'noctua' }, { ...N26, nota: 'La líquida chica de Noctua', url: 'https://www.noctua.at/en/products/nl-lc1-24/specifications' }),
    aio('krplus26', 'NZXT', 'Kraken Plus 360 RGB (2026)', 360, 394, 27, 290, { forma: 'cil', pantalla: 1, vent: 'aro' }, { ...N26, nota: 'Pantalla de 1,8 pulgadas y ventiladores de una sola pieza', url: 'https://nzxt.com/en-intl/products/kraken-plus-360-rgb?market=intl' }),
    aio('krcore26', 'NZXT', 'Kraken Core 360 (2026)', 360, 394, 27, 270, { forma: 'cil', lema: 'NZXT', vent: 'basico' }, { ...N26, nota: 'Sin luces ni pantalla', url: 'https://nzxt.com/en-intl/blogs/news/meet-the-kraken-core-360-and-420' }),
    { id: 'r-nhd15g2b', marca: 'Noctua', modelo: 'NH-D15 G2 chromax.black', tipo: 'aire', h: 168, cap: 253, zoc: TODOS, ramH: 32, arte: { torres: 2, ancho: 150, prof: 56, vs: 140, vent: 'chromax', tubos: 8, dz: 0, color: '#1c1d1f', tubo: '#232528', tapa: '#17181a' }, url: 'https://www.techpowerup.com/343066/noctua-presents-chromax-black-versions-of-its-nh-d15-g2-and-nf-a14x25-g2' }
  ]);

  // ---- placas de video
  const gpu = (id, marca, modelo, vram, l, h, t, w, fte, con, arte, ex = {}) => ({ id: 'v-' + id, marca, modelo, vram, l, h, t, w, fte, con, arte, ...N26, ...ex }), G6 = '8 GB GDDR6', U8 = '8 pines';
  pon('gpu', [
    gpu('90matrix', 'ASUS', 'ROG Matrix Platinum GeForce RTX 5090', '32 GB GDDR7', 370.3, 150.5, 77.3, 600, 1200, '12V-2x6', { n: 3, est: 'astral', cuarto: 1, color: '#26282d', trasera: '#191a1e', acento: '#c9ced3', filos: '#c9ced3', aspa: '#1f2125' }, { ed: 2025, an: undefined, nota: 'Por los 30 años de las placas de video de ASUS', url: 'https://rog.asus.com/graphics-cards/graphics-cards/rog-matrix/rog-matrix-rtx5090-p32g-30th/spec' }),
    gpu('9050cha', 'ASRock', 'Radeon RX 9050 Challenger', G6, 249, 132, 41, 92, 450, U8, { n: 2, est: 'acero', color: '#1f2125', trasera: '#17181b', aspa: '#26282c', acento: '#8b9298', lema: 'CHALLENGER' }, { url: 'https://asrock.com/Graphics-Card/AMD/Radeon%20RX%209050%20Challenger%208GB/index.asp' }),
    gpu('9050gig', 'Gigabyte', 'Radeon RX 9050 GAMING OC', G6, 280, 117, 40, 92, 450, U8, { n: 3, est: 'wind', aros: 1 }, { url: 'https://www.gigabyte.com/in/Graphics-Card/GV-R9050GAMING-OC-8GD/sp' }),
    gpu('9050lp', 'PowerColor', 'Radeon RX 9050 Low Profile', G6, 215, 79, 35, 92, 400, U8, { n: 3, est: 'acero', color: '#1d1f23', trasera: '#17181b', aspa: '#26282c', acento: '#7f868c', lema: '' }, { nota: 'Bajita, para gabinetes muy finos', url: 'https://www.techpowerup.com/355538/powercolor-radeon-rx-9050-8-gb-low-profile-specs-confirmed-needs-8-pin-power' })
  ]);

  // ---- gabinetes
  const gab = (id, marca, modelo, D, W, H, gp, cool, rad, vent, arte, ex = {}) => ({ id: 'g-' + id, marca, modelo, D, W, H, placas: AT, gpu: gp, cool, fte: 'ATX', rad, vent, blanco: 1, arte, ap: 1, ...N26, ...ex }), t3 = { sup: 3, fre: 3, tra: 1 }, rt = { sup: 360, fre: 360 }, cur = { tipo: 'torre', fre: 'curvo', frente: 8 }, NZ = 'https://nzxt.com/blogs/news/nzxt-launches-h7-and-h5-cases-in-single-piece-curved-glass-plus-kraken-coolers', PH = 'https://phanteks.com/product-release-xt-series-5/';
  const x50 = (id, n, color, dentro, ex = {}) => gab('x50' + id, 'HYTE', 'X50' + n, 510, 255, 485, 430, 170, rt, t3, { tipo: 'torre', fre: 'malla', malla: 'media', suave: 46, frente: 34, fy0: 40, fy1: 460, techo: 56, ...(color ? { color, dentro } : {}) }, { an: undefined, nota: 'Puntas redondeadas y vidrio que apaga el ruido', url: 'https://hyte.com/x50', ...ex });
  pon('gab', [
    gab('u100r', 'Lian Li', 'Vector U100R', 446, 239, 512, 410, 180, { sup: 360 }, { sup: 3, inf: 2, tra: 1 }, { ...cur, cr: 62, flota: 22, pie: 10, techo: 44, zt: 30 }, { psuMax: 170, nota: 'La parte de arriba flota sobre la base. Salió el 11 de diciembre', url: 'https://www.techpowerup.com/355725/lian-li-introduces-vector-u100r-floating-design-with-wraparound-glass' }),
    gab('h726', 'NZXT', 'H7 (2026)', 551, 260, 525, 495, 185, { sup: 360, lat: 360 }, { sup: 3, lat: 3, tra: 1 }, { ...cur, cr: 74, cubreX: 390, techo: 66, zt: 36 }, { placas: FT, nota: 'Frente y costado de un solo vidrio curvo', url: NZ }),
    gab('h726r', 'NZXT', 'H7 RGB+ (2026)', 551, 260, 525, 495, 185, { sup: 360, lat: 360 }, { sup: 3, lat: 3, tra: 1 }, { ...cur, cr: 74, cubreX: 390, techo: 66, zt: 36, tiras: 1 }, { placas: FT, nota: 'Un solo vidrio curvo, con luces', url: NZ }),
    gab('h526', 'NZXT', 'H5 (2026)', 431, 233, 468, 420, 170, { sup: 360, lat: 360 }, { sup: 3, lat: 3, tra: 1 }, { ...cur, cr: 62, cubreX: 284, techo: 50, zt: 36 }, { nota: 'Frente y costado de un solo vidrio curvo', url: NZ }),
    gab('h526r', 'NZXT', 'H5 RGB+ (2026)', 431, 233, 468, 420, 170, { lat: 360 }, { lat: 3, tra: 1 }, { ...cur, cr: 62, cubreX: 284, techo: 30, zt: 36, tiras: 1, techoVidrio: 1, botonZ: 78 }, { nota: 'Vidrio curvo y también en el techo', url: NZ }),
    gab('xtv5', 'Phanteks', 'XT V5', 452, 235, 430, 430, 175, { sup: 360 }, { sup: 3, tra: 1 }, { tipo: 'torre', fre: 'vidrio', cubre: false, fuenteFre: 1, techo: 58 }, { psuMax: 159, nota: 'Compacto: la fuente va adelante', url: PH }),
    gab('xtv5l', 'Phanteks', 'XT V5-LCD', 452, 235, 430, 430, 175, { sup: 360 }, { sup: 3, tra: 1 }, { tipo: 'torre', fre: 'vidrio', cubre: false, fuenteFre: 1, techo: 58, pantallaP: 'temp' }, { psuMax: 159, nota: 'Con pantalla de 7 pulgadas adentro', url: PH }),
    gab('xtm5', 'Phanteks', 'XT M5', 452, 235, 430, 400, 175, { sup: 360, fre: 360 }, t3, { tipo: 'torre', fre: 'malla', cubre: false, fuenteFre: 1, fuenteD: 32, techo: 58 }, { psuMax: 159, nota: 'Compacto y de malla: la fuente va adelante', url: PH }),
    gab('tr200w', 'Thermaltake', 'TR200 WS con madera', 494, 220, 364, 365, 175, { sup: 360 }, { sup: 3, tra: 1 }, { tipo: 'torre', fre: 'madera', frente: 30, cubre: false, fuenteFre: 2, techo: 34, supX: 440 }, { placas: ['mATX', 'ITX'], psuMax: 170, url: 'https://thermaltakeusa.com/products/tr200-ws-micro-chassis-ca-11l-00s1nn-ws' }),
    gab('air54', 'Corsair', 'AIR 5400', 470, 340, 467, 360, 180, { sup: 360, lat: 360, inf: 360 }, { sup: 3, lat: 3, inf: 3, tra: 1 }, { tipo: 'acuario', zt: 116, techo: 74 }, { placas: FT, psuMax: 200, an: undefined, nota: 'El radiador va en una cámara aparte', url: 'https://www.corsair.com/explorer/diy-builder/cases/corsair-air-5400-everything-you-need-to-know/' }),
    gab('mf600', 'Cooler Master', 'MasterFrame 600 Mesh', 514, 244, 514, 485, 190, rt, t3, { tipo: 'torre', fre: 'malla', malla: 'media', techo: 66 }, { placas: FT, psuMax: 235, an: undefined, url: 'https://www.coolermaster.com/en-global/products/masterframe-600-mesh/' }),
    gab('bf360', 'HAVN', 'BF 360 Flow', 515, 254, 522, 410, 195, { sup: 360 }, { sup: 3, fre: 2, tra: 1 }, { tipo: 'torre', fre: 'malla', sf: 180, st: 140, techo: 74, fy0: 120, fy1: 490 }, { placas: FT, psuMax: 200, an: undefined, nota: 'Con dos ventiladores de 18 cm adelante', url: 'https://www.tomshardware.com/pc-components/pc-cases/havn-bf360-flow-case-review' }),
    gab('epoch', 'Fractal Design', 'Epoch', 447, 215, 469, 372, 170, { sup: 240, fre: 360 }, { sup: 2, fre: 3, tra: 1 }, { tipo: 'torre', fre: 'malla', techo: 50 }, { an: undefined, url: 'https://www.fractal-design.com/products/cases/epoch/epoch/black-solid/' }),
    gab('epochxl', 'Fractal Design', 'Epoch XL', 503, 240, 509, 425, 176, rt, t3, { tipo: 'torre', fre: 'malla', techo: 60 }, { placas: FT, an: undefined, url: 'https://www.fractal-design.com/products/cases/epoch/epoch-xl' }),
    x50('', ''), x50('f', ' Strawberry Milk', '#f0bfca', '#f7dde3', { blanco: 0 }), x50('m', ' Matcha Milk', '#b9cc9f', '#dbe6cc', { blanco: 0 }), x50('t', ' Taro Milk', '#b7a6d3', '#dcd3ea', { blanco: 0 }), x50('c', ' Wild Cherry', '#9f1a2c', '#1b1214', { blanco: 0 })
  ]);

  // ---- monitores
  const mon = (id, marca, modelo, pulg, res, hz, panel, arte, ex) => ({ id: 'n-' + id, marca, modelo, pulg, res, hz, panel, arte: { pie: 'v', ...arte }, ...N26, ...ex }), U = [21.33, 9], RA = 'https://rog.asus.com/monitors/27-to-31-5-inches/';
  pon('mon', [
    mon('34wcdn', 'ASUS', 'ROG Swift OLED PG34WCDN', 33.9, '3440 × 1440', 360, 'QD-OLED', { luz: 1 }, { prop: [21.5, 9], curva: 1800, nota: 'Cada punto con rojo, verde y azul parejos: letras más nítidas', url: 'https://rog.asus.com/nz/monitors/32-to-34-inches/rog-swift-oled-pg34wcdn/spec/' }),
    mon('341x36', 'MSI', 'MPG 341CQR QD-OLED X36', 33.9, '3440 × 1440', 360, 'QD-OLED', { luz: 1 }, { prop: [21.5, 9], curva: 1800, url: 'https://www.msi.com/Monitor/MPG-341CQR-QD-OLED-X36/Specification' }),
    mon('27ucwm', 'ASUS', 'ROG Swift OLED PG27UCWM', 26.5, '3840 × 2160', 240, 'OLED', { luz: 1 }, { nota: 'También va a 480 Hz en Full HD', url: RA + 'rog-swift-oled-pg27ucwm/spec/' }),
    mon('27aqdpg', 'ASUS', 'ROG Strix OLED XG27AQDPG', 26.5, '2560 × 1440', 500, 'QD-OLED', { luz: 1 }, { an: undefined, url: RA + 'rog-strix-oled-xg27aqdpg/' }),
    mon('52g', 'LG', 'UltraGear evo 52G930B', 51.6, '5120 × 2160', 240, 'VA', { luz: 1 }, { prop: U, curva: 1000, nota: 'Enorme: 117 cm de ancho', url: 'https://lg.com/us/monitors/lg-52g930b-b-gaming-monitor' }),
    mon('u52', 'Dell', 'UltraSharp U5226KW', 51.5, '6144 × 2560', 120, 'IPS', { pie: 'plano', color: '#2a2c2f' }, { prop: [21.6, 9], curva: 4200, nota: 'Reemplaza a dos o tres monitores de oficina', url: 'https://www.storagereview.com/review/dell-ultrasharp-u5226kw-review-a-massive-52-inch-6k-display-for-your-entire-workflow' })
  ]);

  // ---- teclados, mouse, auriculares, controles y botoneras
  const tec = (id, marca, modelo, formato, con, arte, dato, ex = {}) => ({ id: 't-' + id, marca, modelo, formato, con, arte, dato, ...N26, ...ex }), LX = 'https://www.logitechg.com/en-ae/discover/learn/pro-x2-rapid-vs-pro-x-tkl-rapid';
  pon('tec', [
    tec('x2rapid', 'Logitech', 'G PRO X2 RAPID', 'TKL', 'Cable', { alto: 24, margen: 7, color: '#17181b', perilla: 1, pantalla: 'temp' }, 'Magnético, con pantallita', { url: LX }), tec('x2rapidm', 'Logitech', 'G PRO X2 RAPID magenta', 'TKL', 'Cable', { alto: 24, margen: 7, color: '#d9509a', tecla: '#e874b2', perilla: '#f3a3cd', pantalla: 'temp' }, 'Magnético, con pantallita', { url: LX }), tec('x2rapidw', 'Logitech', 'G PRO X2 RAPID blanco', 'TKL', 'Cable', { alto: 24, margen: 7, color: '#e9ebec', tecla: '#f2f3f3', perilla: '#cfd4d7', pantalla: 'temp' }, 'Magnético, con pantallita', { url: LX }),
    tec('galleon', 'Corsair', 'GALLEON 100 SD', 'TKL', 'Cable', { alto: 24, margen: 6, der: 88, arriba: 20, color: '#1a1b1e', metal: .5, filo: 1 }, 'Con doce teclas con pantalla en lugar de los números', { url: 'https://www.corsair.com/explorer/gamer/keyboards/galleon-100-sd/' }),
    tec('reclusa', 'Razer', 'Reclusa X Mini', '65', 'Cable', { alto: 24, margen: 4, color: '#17181b', tecla: '#1f2023', acentos: ['#2fb5a8', '#e9ebec'] }, 'Mecánico, barato y desarmable', { url: 'https://www.razer.com/newsroom/product-news/reclusa-x-mini-65' }),
    tec('w80p', 'Wooting', '80HE+', 'TKL', 'Cable', { alto: 26, margen: 5, color: '#24262b', term: 'trans' }, 'Magnético, con la barra espaciadora partida', { url: 'https://wooting.io/wooting-80he-plus' }), tec('w60v2', 'Wooting', '60HE v2 de aluminio', '60', 'Cable', { alto: 26, margen: 6, color: '#c9cdd0', metal: .85, tecla: '#1f2023' }, 'Magnético analógico', { ap: 1, url: 'https://pcgamer.com/hardware/gaming-keyboards/wooting-60he-v2-review' })
  ]);
  const mou = (id, marca, modelo, g, med, arte, dato, url) => ({ id: 'o-' + id, marca, modelo, g, con: IN, med, arte: { perfil: 'sim', dpi: 0, ...arte }, dato, url, ...N26 }), VV = 'https://www.razer.com/blog/razer-viper-v4-pro-same-trusted-shape-sharper-performance';
  pon('mou', [mou('vv4', 'Razer', 'Viper V4 Pro', 49, [127.1, 63.9, 39.9], {}, 'De competición', VV), mou('vv4w', 'Razer', 'Viper V4 Pro blanco', 50, [127.1, 63.9, 39.9], { color: '#eceeef' }, 'De competición', VV), mou('haste3', 'HyperX', 'Pulsefire Haste 3 Pro', 47, [127.1, 66.9, 38.3], { color: '#1b1b1d', term: 'carbono' }, 'De fibra de carbono', 'https://the-gadgeteer.com/2026/09/11/hyperx-pulsefire-haste-3-pro-8k-wireless-gaming-mouse/')]);
  pon('aur', [{ id: 'a-hs80v2', marca: 'Corsair', modelo: 'HS80 v2 MAX', con: IN, arte: { color: '#4b4f55', almo: '#26282c', acento: '#6d737b', rgb: 1, oval: 1 }, dato: 'Con micrófono y luces', ...N26, url: 'https://www.corsair.com/newsroom/press-release/corsair-launches-the-hs80-v2-max-wireless-gaming-headset-engineered-for-competitive-gamers-and-built-to-win' }, { id: 'a-alphaair', marca: 'HyperX', modelo: 'Cloud Alpha Air', con: 'Cable', arte: { acento: '#2b2d31', metal: 1, oval: 1, rejilla: 1 }, dato: 'Abiertos, con micrófono', ...N26, url: 'https://engadget.com/2241185/hyperx-first-open-back-gaming-headset-brings-the-bass' }]);
  const VI = { ed: 2026, nota: 'Edición Grand Theft Auto VI, del 19 de noviembre', url: 'https://blog.playstation.com/2026/09/03/first-look-at-the-grand-theft-auto-vi-limited-edition-dualsense-wireless-controllers/' };
  pon('joy', [{ id: 'j-vi6n', marca: 'Sony', modelo: 'DualSense Grand Theft Auto VI negro', con: IN, arte: { ps: 1, color: '#15151b', deg: '#6a2f9c', term: 'brillo', stick: '#b0398f', gatillo: '#1b1c22' }, ...VI }, { id: 'j-vi6b', marca: 'Sony', modelo: 'DualSense Grand Theft Auto VI blanco', con: IN, arte: { ps: 1, color: '#f4efe9', deg: '#f3a9c4', term: 'brillo', stick: '#7fcbd6', gatillo: '#f4efe9' }, ...VI }]);
  pon('ext', [{ id: 'x-plusxl', marca: 'Elgato', modelo: 'Stream Deck + XL', dato: '36 teclas con pantalla, 6 perillas y franja táctil', arte: { forma: 'plus', med: [9, 4, 18, 22, 6] }, ap: 1, ...N26, url: 'https://help.elgato.com/hc/en-us/articles/44835542537617-Elgato-Stream-Deck-XL-Technical-Specifications' }]);
  C.push({ cat: 'jue', id: 'z-frame', marca: 'Valve', modelo: 'Steam Frame en soporte', f: 'visor', op: { c1: '#26282c', liso: 1 }, ed: [['c1', 'color', 'Color']], va: 'm', fijo: 1, ...N26, dato: 'Lentes de realidad virtual', nota: 'Salieron el 14 de septiembre', url: 'https://gameinformer.com/2026/09/14/heres-how-to-get-a-steam-frame-valves-vr-headset-and-how-much-it-costs' });
  PC.porId = Object.fromEntries(C.map(e => [e.id, e]));
}
