#!/bin/sh
# Escribe version.txt: número de versión y huella de cada archivo. Córrelo antes de publicar;
# la app de Android lo consulta para actualizarse sola.
cd "$(dirname "$0")/.." || exit 1
{ date -u +%y%m%d%H%M; sha256sum index.html ./*.js ./*.webp ./*.jpg logo.png icon180.png icon512.png | sed 's# \./# #' | grep -v ' sw\.js$'; } > version.txt.new
mv version.txt.new version.txt
