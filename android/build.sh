#!/bin/sh
# Compila y firma Valfit.apk sin Android Studio.
#   ANDROID_JAR  biblioteca de Android 14 (android.jar de la plataforma 34, o android-all de Robolectric)
#   KEYS         carpeta privada con valfit.keystore y clave.txt; nunca va en este repositorio
#   VCODE/VNAME  número y nombre de versión; VCODE debe subir en cada APK
# Siempre la misma llave: con otra, Android obliga a desinstalar y se pierden los datos.
set -e
cd "$(dirname "$0")"
: "${ANDROID_JAR:?}" "${KEYS:?}"
VCODE=${VCODE:-1} VNAME=${VNAME:-1.0} OUT=${OUT:-/tmp/valfit-apk}
rm -rf "$OUT"; mkdir -p "$OUT/gen" "$OUT/cls" "$OUT/assets/web"
[ -f "$KEYS/valfit.keystore" ] || { echo "Falta la llave de firma en $KEYS"; exit 1; }
(cd .. && sed 1d version.txt | sha256sum -c --quiet) || { echo 'version.txt no coincide: corre version.sh'; exit 1; }
sed 1d ../version.txt | awk '{print $2}' | while read -r f; do cp "../$f" "$OUT/assets/web/"; done
cp ../version.txt ../LICENSE-three.txt "$OUT/assets/web/"
aapt2 compile --dir res -o "$OUT/res.zip"
aapt2 link -I "$ANDROID_JAR" --manifest AndroidManifest.xml -A "$OUT/assets" --java "$OUT/gen" \
  --min-sdk-version 24 --target-sdk-version 34 --version-code "$VCODE" --version-name "$VNAME" -o "$OUT/base.apk" "$OUT/res.zip"
javac -nowarn -encoding UTF-8 --release 8 -cp "$ANDROID_JAR" -d "$OUT/cls" $(find src "$OUT/gen" -name '*.java')
if command -v d8 >/dev/null; then d8 --min-api 24 --lib "$ANDROID_JAR" --output "$OUT" $(find "$OUT/cls" -name '*.class')
else dalvik-exchange --dex --min-sdk-version=24 --output="$OUT/classes.dex" "$OUT/cls"; fi
(cd "$OUT" && zip -q -j base.apk classes.dex)
zipalign -f -p 4 "$OUT/base.apk" "$OUT/aligned.apk"
apksigner sign --ks "$KEYS/valfit.keystore" --ks-pass "file:$KEYS/clave.txt" --ks-key-alias valfit --out "$OUT/Valfit.apk" "$OUT/aligned.apk"
apksigner verify --min-sdk-version 24 "$OUT/Valfit.apk"
ls -l "$OUT/Valfit.apk"
