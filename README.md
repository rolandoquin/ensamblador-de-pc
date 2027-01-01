# Ensamblador de PC

Armá tu PC en 3D, pieza por pieza, y usala en el escritorio.

- Más de 1200 productos, con lo que salió hasta diciembre de 2026: gabinetes, placas, procesadores, placas de video, refrigeración, monitores, teclados, mouse, sillas, consolas y adornos.
- Un asistente que arma una por vos: contestás cuatro preguntas y te propone tres PC compatibles.
- Se arma con las manos: llevás cada pieza a su lugar, atornillás, enchufás los cables y la encendés. Te toma el tiempo.
- Cómo rinde: cuadros por segundo estimados en 16 juegos, temperaturas, ruido y el recorrido del aire dibujado en 3D.
- Prueba de potencia: medio minuto a fondo en el monitor, con puntaje, temperaturas, ventiladores que se aceleran y ruido.
- Un video de tu PC armándose sola o un paseo de cámara, con música, hecho en tu propio equipo.
- En tu mesa: con un iPhone o un iPad la ves con la cámara, a tamaño real (archivo USDZ que arma la misma página).
- Se manda con un link que abre la misma PC en 3D. El armado viaja adentro del link y no pasa por ningún servidor.
- Refrigeración líquida a medida, con caños rígidos, depósito y bloque para la placa de video.
- Once cuartos completos con muebles, ventana y vista: loft, cabaña con chimenea, biblioteca, estudio, piso alto y más. De día, al atardecer, de noche o según tu reloj, con lluvia, tormenta o nieve por la ventana. El sol entra por la ventana y la luz rebota en las paredes también en la vista normal.
- Pantallitas de los refrigeradores a elección: temperatura, reloj, ojitos, ondas, un texto o una foto.
- Nueve formas de escritorio y muchas tapas de madera, piedra y resina.
- Modo realista: calcula la luz rayo por rayo cuando la vista queda quieta, y saca fotos así.
- Ediciones especiales de 2026 y colecciones que se ponen de un toque.
- Avisa qué no es compatible, calcula el consumo y enseña a armarla paso a paso.
- Se puede pintar cada pieza y elegir la calidad gráfica según el equipo. En automático mide la placa de video y ajusta sola la definición y los cuadros por segundo, hasta los que muestre la pantalla (144 o más).
- Liviana: las maderas, telas y vistas se dibujan en otro núcleo del procesador, y lo que ya no se ve deja la memoria.
- Casi 190 muñecos y adornos que se arrastran y se personalizan: pecera con peces que nadan, tocadiscos, impresora 3D trabajando, plantas, lámparas, bicicleta y un perro que respira dormido. Con doce ideas para sumar de un toque.
- Mantiene un ritmo parejo al girar y, si anda lenta, da un diagnóstico para copiar.
- El monitor funciona: videos de YouTube con su link, videos propios y un juego.

## Tenerla en el celular

Abrí la página y agregala a la pantalla de inicio. En iPhone: Safari, Compartir, "Agregar a inicio". En Android: Chrome, menú de tres puntos, "Agregar a la pantalla principal". Después abre también sin internet.

## App para Windows

[**Bajar el instalador**](https://github.com/rolandoquin/ensamblador-de-pc/raw/main/descargas/Instalar-Ensamblador-de-PC.exe) (versión 1.5, 111 MB, para Windows 10 y 11 de 64 bits). Abrilo y se instala sola, sin permisos de administrador. Si ya tenías una versión anterior, conserva tus armados. En esta app el monitor trae además un navegador de verdad: abre YouTube y cualquier otro sitio. En las laptops con dos placas de video usa la más potente.

El instalador no tiene firma digital, así que Windows puede mostrar el aviso "Windows protegió su PC". Si lo bajaste de acá, tocá "Más información" y después "Ejecutar de todas formas".

Para armarlo vos: la carpeta `escritorio` tiene todo lo necesario y `escritorio/arma.sh` hace el trabajo desde Linux.

## Cómo está hecha

Es una página estática, sin servidor ni pasos de compilación: alcanza con servir esta carpeta. La app de Windows es la misma página adentro de [Electron](https://www.electronjs.org). Los armados y las fotos propias quedan guardados en el navegador de cada persona y no se suben a ningún lado.

## Aclaraciones

Los modelos 3D y los dibujos son representaciones propias. Los nombres y las marcas son de sus dueños y se usan solo para identificar los productos; este proyecto no tiene relación con ellos. Las medidas y los consumos salen de fichas públicas de diciembre de 2026, y los que dicen "aproximada" no se pudieron confirmar: revisá la ficha antes de comprar. Los cuadros por segundo, las temperaturas y el ruido son estimaciones hechas a partir de promedios publicados de cada placa de video y procesador.

Usa [three.js](https://threejs.org) (MIT) y las tipografías Archivo y Pacifico (OFL). Los textos de esas licencias están en la carpeta `licencias`.
