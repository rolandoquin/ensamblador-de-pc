# Ensamblador de PC

Armá tu PC en 3D, pieza por pieza, y usala en el escritorio.

- Más de 1100 productos: gabinetes, placas, procesadores, placas de video, refrigeración, monitores, teclados, mouse, consolas y adornos.
- Refrigeración líquida a medida, con caños rígidos, depósito y bloque para la placa de video.
- Once cuartos completos con muebles, ventana y vista: loft, cabaña con chimenea, biblioteca, estudio, piso alto y más. De día, al atardecer o de noche.
- Nueve formas de escritorio y muchas tapas de madera, piedra y resina.
- Modo realista: calcula la luz rayo por rayo cuando la vista queda quieta, y saca fotos así.
- Ediciones especiales de 2026 y colecciones que se ponen de un toque.
- Avisa qué no es compatible, calcula el consumo y enseña a armarla paso a paso.
- Se puede pintar cada pieza y elegir la calidad gráfica según el equipo.
- El monitor funciona: videos de YouTube con su link, videos propios y un juego.

## Tenerla en el celular

Abrí la página y agregala a la pantalla de inicio. En iPhone: Safari, Compartir, "Agregar a inicio". En Android: Chrome, menú de tres puntos, "Agregar a la pantalla principal". Después abre también sin internet.

## App para Windows

[**Bajar el instalador**](https://github.com/rolandoquin/ensamblador-de-pc/raw/main/descargas/Instalar-Ensamblador-de-PC.exe) (versión 1.1, 110 MB, para Windows 10 y 11 de 64 bits). Abrilo y se instala sola, sin permisos de administrador. Si ya tenías una versión anterior, conserva tus armados. En esta app el monitor trae además un navegador de verdad: abre YouTube y cualquier otro sitio.

El instalador no tiene firma digital, así que Windows puede mostrar el aviso "Windows protegió su PC". Si lo bajaste de acá, tocá "Más información" y después "Ejecutar de todas formas".

Para armarlo vos: la carpeta `escritorio` tiene todo lo necesario y `escritorio/arma.sh` hace el trabajo desde Linux.

## Cómo está hecha

Es una página estática, sin servidor ni pasos de compilación: alcanza con servir esta carpeta. La app de Windows es la misma página adentro de [Electron](https://www.electronjs.org). Los armados y las fotos propias quedan guardados en el navegador de cada persona y no se suben a ningún lado.

## Aclaraciones

Los modelos 3D y los dibujos son representaciones propias. Los nombres y las marcas son de sus dueños y se usan solo para identificar los productos; este proyecto no tiene relación con ellos. Las medidas y los consumos salen de fichas públicas de diciembre de 2026, y los que dicen "aproximada" no se pudieron confirmar: revisá la ficha antes de comprar.

Usa [three.js](https://threejs.org) (MIT) y las tipografías Archivo y Pacifico (OFL). Los textos de esas licencias están en la carpeta `licencias`.
