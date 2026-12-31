// Trabaja en otro núcleo del procesador: hace las imágenes de maderas, telas, pisos, piedras y vistas de la ventana para que la página no se frene.
self.window = self; self.THREE = {};
self.PC = { sinMemo: 1, tex: { lienzo: (w, h) => new OffscreenCanvas(w, h), aTextura: c => ({ image: c }) } };
importScripts('texturas2.js', 'vistas.js');
onmessage = e => {
  const { id, n, a, chico } = e.data; try {
    PC.chico = chico; const q = PC.tex.ya[n](...a);
    // sale dada vuelta, que es como la quiere la placa de video
    const lista = t => { if (!t) return null; const c = t.image, o = new OffscreenCanvas(c.width, c.height), x = o.getContext('2d'); x.translate(0, o.height); x.scale(1, -1); x.drawImage(c, 0, 0); return o.transferToImageBitmap(); }, col = lista(q.col), nor = lista(q.nor);
    postMessage({ id, col, nor }, [col, nor].filter(Boolean));
  } catch (x) { postMessage({ id, mal: String(x).slice(0, 200) }); }
};
