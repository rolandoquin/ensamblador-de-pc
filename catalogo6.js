// Más cosas para el cuarto (modelos en m_adornos3.js). Las medidas las escribe medidas3.js.
{
  const PC = window.PC, C = PC.CATALOGO, co = (k, t) => [k, 'color', t], tx = (k, t, n = 16) => [k, 'texto', t, n], op = (k, t, o) => [k, 'op', t, o], DIB = ['dib', 'dibujo', 'Imagen'], MAD = op('mad', 'Madera', { roble: 'Roble', nogal: 'Nogal', negro: 'Negro', blanco: 'Blanco' }), M3 = { va: 'p' }, S3 = { va: 's', fijo: 1 };
  // entran al final de su grupo: así no cambia el lugar de las fotos de antes
  const ado = (cat, l) => { const i = C.findLastIndex(e => e.cat === cat) + 1; C.splice(i, 0, ...l.map(([id, modelo, f, o = {}, ed = [], ex = {}]) => ({ cat, id: 'z-' + id, marca: '', modelo, f, op: o, ed, va: 'm', nuevo: 1, ...ex }))); };
  ado('cos', [
    ['pece', 'Pecera con peces', 'pecera', { c1: '#ff7a1f', c2: '#4fb6d8', n: 4 }, [op('n', 'Peces', { 1: '1', 2: '2', 4: '4', 6: '6' }), co('c1', 'Peces'), co('c2', 'Luz')], { dato: 'Los peces nadan' }],
    ['toca', 'Tocadiscos', 'tocadisco', { mad: 'nogal', c1: '#d8432f', txt: 'Lado A' }, [tx('txt', 'Disco', 16), co('c1', 'Etiqueta'), MAD], { dato: 'El disco gira' }],
    ['i3d', 'Impresora 3D', 'impre3d', { c1: '#ff7a1f' }, [co('c1', 'Plástico')], { fijo: 1, dato: 'Hace un florero, capa por capa' }],
    ['multi', 'Impresora multifunción', 'multi', { c1: '#f0f1f1', dib: 'montes' }, [DIB, co('c1', 'Color')], { fijo: 1, dato: 'Con una hoja recién impresa' }],
    ['ajed', 'Ajedrez', 'ajedrez', { mad: 'nogal', c1: '#ead9b8', c2: '#2c2019' }, [co('c1', 'Claras'), co('c2', 'Oscuras'), MAD], { dato: 'Con la partida empezada' }],
    ['cafe', 'Cafetera', 'cafetera', { c1: '#c0392b', txt: 'Café' }, [tx('txt', 'Cartel', 12), co('c1', 'Color')], { dato: 'Con una taza servida' }],
    ['tere', 'Tereré y termo', 'terere', { c1: '#8a4b2a', c2: '#d9c6a2', txt: 'Tereré' }, [tx('txt', 'Grabado', 14), co('c1', 'Cuero'), co('c2', 'Guampa')], { dato: 'Termo forrado y guampa con hielo' }],
    ['aren', 'Reloj de arena', 'arena', { c1: '#e0b36a', mad: 'nogal' }, [co('c1', 'Arena'), MAD], { dato: 'Cae la arena y se da vuelta' }],
    ['cale', 'Calendario', 'calendario', { c1: '#d8432f' }, [co('c1', 'Color')], { dato: 'Muestra el día de hoy' }],
    ['cuad', 'Cuaderno y lapicera', 'cuaderno', { c1: '#2f5f8a', txt: 'Armar la PC' }, [tx('txt', 'Título', 26), co('c1', 'Tapa')]],
    ['radi', 'Radio retro', 'radio', { c1: '#e9dfc8', mad: 'nogal', txt: 'Radio' }, [tx('txt', 'Nombre', 12), co('c1', 'Frente'), MAD]],
    ['nas', 'Servidor de archivos', 'nas', { n: 2, c1: '#1b1c1f', txt: 'Copias' }, [op('n', 'Discos', { 2: '2', 4: '4' }), tx('txt', 'Nombre', 10), co('c1', 'Color')], { fijo: 1, dato: 'Titilan las luces de los discos' }],
    ['pizz', 'Pizza', 'pizza', { c1: '#c0392b', txt: 'Pizza' }, [tx('txt', 'Caja', 14), co('c1', 'Dibujo')], { dato: 'Le falta una porción' }]
  ]);
  ado('luc', [
    ['lpie', 'Lámpara de pie', 'lpie', { t: 'rec', c1: '#1d1e21', c2: '#f1e6d0' }, [op('t', 'Modelo', { rec: 'Recta', tri: 'Trípode', arco: 'De arco' }), co('c1', 'Estructura'), co('c2', 'Pantalla')], { ...S3, pref: [-.20, 40] }],
    ['guir', 'Guirnalda de luces', 'guirnalda', { w: 1400, c1: '#ffc46b' }, [op('w', 'Largo', { 900: '90 cm', 1400: '140 cm', 2000: '200 cm' }), ['col', 'sw', 'De colores'], co('c1', 'Luz')], { ...M3, fijo: 1 }],
    ['vela', 'Velas aromáticas', 'vela', { n: '3', c1: '#c98a5a', txt: 'Vainilla' }, [op('n', 'Cantidad', { 1: '1', 2: '2', 3: '3' }), tx('txt', 'Aroma', 14), co('c1', 'Cera')], { dato: 'La llama se mueve' }],
    ['satu', 'Planeta que flota', 'saturno', { c1: '#e6b672' }, [co('c1', 'Color')], { dato: 'Flota y gira' }],
    ['sal2', 'Lámpara de sal', 'sal', { c1: '#ff8a4a' }, [co('c1', 'Luz')]]
  ]);
  ado('plt', [
    ['orqu', 'Orquídea', 'orquidea', { c1: '#eceeee', c2: '#d24fa0' }, [co('c1', 'Maceta'), co('c2', 'Flores')]],
    ['cint', 'Lazo de amor', 'cinta', { c1: '#d8a24a' }, [co('c1', 'Maceta')], { dato: 'Con sus hijitos colgando' }],
    ['terr', 'Terrario', 'terrario', { c1: '#d8432f' }, [co('c1', 'Honguitos')], { dato: 'Un bosque en un frasco' }],
    ['ficu', 'Ficus lira', 'ficus', { c1: '#e9ebec' }, [co('c1', 'Maceta')], { ...S3, pref: [1.22, 40] }],
    ['palm', 'Palmera areca', 'palmera', { c1: '#b9764a' }, [co('c1', 'Maceta')], { ...S3, pref: [-.28, 60] }]
  ]);
  ado('prd', [
    ['corc', 'Pizarra de corcho', 'corcho', { mad: 'roble', c1: '#ffd94a', txt: 'Comprar la PC', dib: 'montes' }, [tx('txt', 'Nota amarilla', 24), DIB, MAD, co('c1', 'Color de la nota')], { ...M3, fijo: 1, dato: 'Con notas, fotos y una entrada' }],
    ['tvp', 'Tele de pared', 'tvpared', { p: 55, dib: 'aurora', c1: '#ff7a3d', c2: '#3a6fe0' }, [op('p', 'Tamaño', { 43: '43"', 55: '55"', 65: '65"', 75: '75"' }), DIB, tx('txt', 'Texto', 24), co('c1', 'Primer color'), co('c2', 'Segundo color')], { ...M3, fijo: 1 }],
    ['bici', 'Bicicleta colgada', 'bici', { c1: '#1f8a70' }, [co('c1', 'Cuadro')], { ...M3, fijo: 1 }],
    ['vini', 'Discos de vinilo', 'vinilos', { dib: 'atardecer', txt: 'Verano eterno', c1: '#ff2f74', c2: '#2f6bff', mad: 'nogal' }, [DIB, tx('txt', 'Nombre del disco', 18), ['v', 'sw', 'Uno arriba del otro'], MAD, co('c1', 'Primer color'), co('c2', 'Segundo color')], { ...M3, fijo: 1 }],
    ['aire', 'Aire acondicionado', 'split', { c1: '#f3f4f4', g: 24, txt: 'Inverter' }, [op('g', 'Temperatura', { 18: '18°', 21: '21°', 24: '24°', 27: '27°' }), tx('txt', 'Nombre', 12), co('c1', 'Color')], { ...M3, fijo: 1 }],
    ['arob', 'Aro de básquet', 'aro2', { c1: '#e2572b', txt: 'Básquet' }, [tx('txt', 'Texto', 14), co('c1', 'Color')], M3]
  ]);
  ado('pis', [
    ['perr', 'Perro dormido', 'perro', { c1: '#c98d52', c2: '#5b6f8a', c3: '#d8322f' }, [co('c1', 'Pelo'), co('c2', 'Camita'), co('c3', 'Collar')], { ...S3, pref: [1.18, 620], dato: 'Respira mientras duerme' }],
    ['bibl', 'Biblioteca', 'biblio', { w: 900, mad: 'roble', s: 4 }, [op('w', 'Ancho', { 600: '60 cm', 900: '90 cm', 1200: '120 cm' }), MAD, op('s', 'Libros', { 4: 'Primeros', 9: 'Segundos', 21: 'Terceros' })], { ...S3, pref: [1.42, 0] }],
    ['pian', 'Teclado musical', 'piano', { c1: '#17181b', txt: 'Canción de cuna' }, [tx('txt', 'Partitura', 20), co('c1', 'Color')], { ...S3, pref: [-.60, 60] }],
    ['ampl', 'Amplificador', 'ampli', { c1: '#1a1b1e', c2: '#b9a27a', txt: 'Trueno' }, [tx('txt', 'Nombre', 12), co('c1', 'Mueble'), co('c2', 'Tela')], { ...S3, pref: [-.18, 40] }],
    ['vpie', 'Ventilador de pie', 'vpie', { c1: '#1d1f23', c2: '#3fb0d8', txt: 'Brisa' }, [tx('txt', 'Nombre', 9), co('c1', 'Color'), co('c2', 'Aspas')], { ...S3, pref: [-.22, 160], g0: 20, dato: 'Gira y mira a los costados' }],
    ['tele2', 'Telescopio', 'telesc', { c1: '#f0f1f2', txt: 'Explorador' }, [tx('txt', 'Nombre', 14), co('c1', 'Tubo')], { ...S3, pref: [-.42, 420] }],
    ['pesa', 'Mancuernas', 'pesas', { c1: '#26282c', c2: '#e0543a' }, [co('c1', 'Grandes'), co('c2', 'Chicas')], { ...S3, pref: [1.35, 120] }],
    ['cajas', 'Cajas de componentes', 'cajas', { c1: '#7a3ff0', c2: '#19d3c5' }, [co('c1', 'Primer color'), co('c2', 'Segundo color')], { ...S3, pref: [-.40, 200], dato: 'Recién llegadas' }],
    ['aspi', 'Aspiradora robot', 'aspira', { c1: '#f1f2f3' }, [co('c1', 'Color')], { ...S3, pref: [1.15, 160] }]
  ]);
  Object.assign(PC.MEDADO, {lpie:[500,500,1560],guir:[1400,40,250],vela:[180,110,130],satu:[250,250,204],sal2:[160,160,210],orqu:[380,190,520],cint:[460,400,260],terr:[162,162,232],ficu:[880,700,1490],palm:[960,940,1460],pece:[352,230,256,[254,310,170,0,0]],toca:[430,400,418],i3d:[400,440,590],multi:[440,480,300],ajed:[400,400,128],cafe:[170,310,282],tere:[200,130,312],aren:[110,110,200],cale:[210,120,152],cuad:[316,224,24],radi:[300,150,374],nas:[108,220,174,[174,96,200,0,0]],pizz:[320,440,350],corc:[820,36,560],tvp:[1230,56,699],bici:[1690,500,920],vini:[1210,32,340],aire:[840,230,290],arob:[460,280,360],perr:[770,660,236],bibl:[906,306,1884,[1885,880,280,0,0]],pian:[1290,400,1100],ampl:[560,260,526],vpie:[490,440,1385],tele2:[960,820,1620],pesa:[720,440,720],cajas:[940,490,545],aspi:[350,400,120]});
  PC.porId = Object.fromEntries(C.map(e => [e.id, e]));
}
