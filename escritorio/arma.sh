#!/bin/bash
# Arma la app de Windows y su instalador, en armado/.
# Necesita curl, unzip, python3, node y makensis (en Ubuntu: apt install nsis). Con "rapido" comprime menos y tarda segundos.
set -e
cd "$(dirname "$0")"
VER=45.8.2
ZIP=electron-v$VER-win32-x64.zip
SUMA=995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3
CARPETA=armado/windows
EXE="$CARPETA/Ensamblador de PC.exe"

mkdir -p armado
if [ ! -f "armado/$ZIP" ]; then
  curl -L --fail --progress-bar -o "armado/$ZIP.parte" "https://github.com/electron/electron/releases/download/v$VER/$ZIP"
  mv "armado/$ZIP.parte" "armado/$ZIP"
fi
echo "$SUMA  armado/$ZIP" | sha256sum --check --quiet
[ -d node_modules ] || npm ci --silent
python3 arma_pagina.py

rm -rf "$CARPETA"
mkdir -p "$CARPETA"
unzip -q "armado/$ZIP" -d "$CARPETA"
rm -f "$CARPETA/resources/default_app.asar"
find "$CARPETA/locales" -type f ! -name es.pak ! -name es-419.pak ! -name en-US.pak -delete
mv "$CARPETA/electron.exe" "$EXE"
mv "$CARPETA/LICENSE" "$CARPETA/LICENSE.electron.txt"
cp -r armado/app "$CARPETA/resources/app"
node arma_exe.js "$EXE"

if [ "$1" = rapido ]; then OPC=-DRAPIDO; fi
makensis -V2 "-DORIGEN=$PWD/$CARPETA" $OPC instalador.nsi
ls -la armado/*.exe
