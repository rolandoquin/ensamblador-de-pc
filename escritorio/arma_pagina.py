# Copia la página adentro de la app de escritorio y la adapta: saca lo que es solo para el celular
# y deja que el monitor abra cualquier sitio web.
import os, re, shutil

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
APP = os.path.join(AQUI, 'armado', 'app')
WEB = os.path.join(APP, 'web')
PERMISOS = ("default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
            "media-src 'self' data: blob:; connect-src 'self' data: blob:; frame-src http: https:; object-src 'none'; base-uri 'none'")

shutil.rmtree(APP, ignore_errors=True)
shutil.copytree(os.path.join(AQUI, 'app'), APP)
os.makedirs(WEB)
for f in sorted(os.listdir(RAIZ)):
    if (f.endswith('.js') and f != 'sw.js') or f == 'icono.png':
        shutil.copy(os.path.join(RAIZ, f), WEB)
for d in ('fotos', 'fuentes', 'luz'):
    shutil.copytree(os.path.join(RAIZ, d), os.path.join(WEB, d))

s = open(os.path.join(RAIZ, 'index.html'), encoding='utf8').read()


def cambia(patron, nuevo, veces=1):
    global s
    s, n = re.subn(patron, lambda _: nuevo, s)
    assert n == veces, (patron, n)


cambia(r'<meta http-equiv="Content-Security-Policy" content="[^"]*">', f'<meta http-equiv="Content-Security-Policy" content="{PERMISOS}">')
cambia(r'<meta name="description"[^>]*>\n', '')
cambia(r', viewport-fit=cover">', '">')
cambia(r'<link rel="(?:manifest|icon|apple-touch-icon)"[^>]*>\n', '', 3)
cambia(r'<meta name="(?:theme-color|mobile-web-app-capable|apple-mobile-web-app-[a-z-]+)"[^>]*>\n', '', 5)
cambia(r'<script>if\("serviceWorker" in navigator\).*?</script>\n', '')
open(os.path.join(WEB, 'index.html'), 'w', encoding='utf8').write(s)
print('página lista:', sum(len(fs) for _, _, fs in os.walk(WEB)), 'archivos')
