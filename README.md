# Valfit

App web de entrenamiento y nutrición en español para iPhone, Android y computadora.

## Entrenamiento

- Evaluación inicial con objetivo, experiencia, si entrenas ahora, qué trabajaste en los últimos días, equipo, molestias, sueño, estrés y preferencias
- Método elegido según esas respuestas, entre 16 comparados con estudios (Heavy Duty, volumen moderado, 5/3/1, pirámides, ondulante y más)
- 273 ejercicios, 65 de ellos de abdomen y 67 de cardio (cuerda, bicicleta, correr, caminar, baile, box, natación), con un modelo humano 3D visto de lado, de frente y de espalda, más los que agregues tú
- Inicio y término por ejercicio, cronómetro de descanso y alarma en plancha y cardio. En los intervalos avisa cada cambio de fuerte a suave
- El coach reacomoda la semana cuando no pudiste o no vas a poder entrenar, y todo se puede deshacer
- Peso y repeticiones editables: la app ajusta las series que faltan y la siguiente sesión
- Color por día: rojo al máximo, naranja a ritmo normal y verde claro relajado
- Gimnasios: equipo, pesos y rutinas de cada lugar, con cambio desde Entrenar
- Comentarios al terminar cada sesión, que modifican las siguientes
- Resumen al cerrar cada semana, con puntos a favor, en contra y cómo mejorarlos

### Figuras 3D

`body.js` mueve el cuerpo, `fig3d.js` arma la escena y los aparatos, y `ex3d.js`, `ex2.js`, `abs.js`, `card.js`, `abs2.js` y `anim.js` tienen las poses. `semana.js` reacomoda la semana y `cardioc.js` contesta sobre cardio. `anim.js` va después de los demás: da animación y máquina propias a ejercicios que antes mostraban la de otro y corrige técnica. Sus miniaturas están en `thumbs5.webp` (`t5` es la posición).

## Coach

Cambia el entrenamiento de hoy o de la semana según tus molestias, tu cansancio o lo que ya entrenaste, con opción de deshacer. Cita los estudios en los que se apoya. Dentro de Claude usa la cuenta de quien lo abre. Fuera de Claude funciona con reglas propias, o con IA si la persona guarda su clave de la API de Anthropic en Perfil.

## Nutrición

- 2,601 alimentos y platillos con sus valores, y 343 recetas para los menús sugeridos, con buscador por platillo o ingrediente
- 22,166 productos de 5,940 marcas, casi todos vendidos en México, más un resumen mundial de proteínas en polvo por marca y tipo, con filtro por tienda (3B, Walmart, Sam's, Bodega Aurrerá y Soriana). 2,220 usan valores estimados de productos parecidos y 2,447 no traen etiqueta, así que la app pide completarla
- Entiende comidas descritas con marcas y medidas, sin internet ni IA, y pregunta las cantidades que faltan
- Alimentos propios, por 100 g o por porción
- Registro de desayuno, comida, cena y colación escrito como lo dirías, con macros estimados
- Análisis de foto con IA. En estudios el error ronda 36 %, así que los gramos se pueden corregir

## Datos

Todo se guarda en el dispositivo de cada persona, o en su espacio privado de Claude si la abre ahí. Una actualización no borra registros:

- Antes de convertir datos al formato nuevo se guarda una copia intacta (`valfit-copia1`, o `copia-v1` en Claude)
- Cada día se guarda una copia del estado anterior (`valfit-copia`)
- Los ejercicios que se retiren conservan su historial

En Perfil puedes guardar una copia y restaurarla en otro dispositivo. La clave de la API nunca se incluye en las copias.

Si cambias el formato de los datos, sube `VER` en `plan.js` y agrega el paso en `migrate`, sin borrar campos.

## Instalar

- iPhone: abre la app en Safari, toca Compartir y luego "Agregar a inicio".
- Android: instala el APK, o abre la app en Chrome y elige "Instalar app" en el menú.

## Widget de iPhone

iOS no permite que un sitio ponga widgets, y publicar una app propia exige la membresía de pago de Apple. `widget.js` lo resuelve con [Scriptable](https://apps.apple.com/mx/app/scriptable/id1405459188), una app gratuita: en Perfil, "Widget para iPhone" copia un script con el plan de 5 semanas y la persona lo pega ahí. Después "Actualizar widget" abre `scriptable:///run/Valfit?d=…` con los datos nuevos.

- No hay servidor: los datos pasan de Valfit a Scriptable dentro del teléfono, sin peso, molestias ni condiciones de salud.
- El widget calcula el día con la fecha real, así que el entrenamiento es correcto aunque Valfit no se abra. Agua, proteína y sesiones muestran lo último que se pasó.
- `widgetIOS` se copia con `toString()`: no puede usar nada definido fuera de esa función. Si cambias el formato de los datos, sube `v` y acepta el anterior en `good`.

## App de Android

`android/` contiene una app mínima que abre estos mismos archivos sin internet y agrega lo que un sitio no puede hacer: alarma del cronómetro con la pantalla apagada, aviso del resumen semanal, cámara y guardado de copias.

Al abrirse consulta `version.txt` en el sitio publicado. Si hay una versión más nueva, descarga los archivos que cambiaron, comprueba su huella y la usa en la siguiente apertura. Si esa versión no arranca, vuelve a la incluida.

Antes de publicar cualquier cambio corre `android/version.sh`. Para generar otro APK usa `android/build.sh`, con un `VCODE` mayor y **siempre la misma llave de firma**: con otra, Android obliga a desinstalar y se pierden los datos. La llave es privada y no va en este repositorio.

## Aviso

Valfit da orientación general y no sustituye a un médico, nutriólogo o entrenador. Las 272 fuentes están en la sección Aprende, Estudios, con buscador y por temas. La ampliación vive en `estudios.js`.

## Créditos

- Los cuerpos 3D derivan de recursos de [MakeHuman](https://static.makehumancommunity.org) que su comunidad publica bajo CC0, modificados para esta app. La anatomía muscular usa sus formas de musculatura (CC0) más un relieve propio (`relief_m.webp`, `relief_f.webp`).
- Descripciones cortas y otros nombres de 152 ejercicios (`mk.js`): Exercise data © MoveKit (https://movekit.com), licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Salen de [exercise-database](https://github.com/movekit-dev/exercise-database), con selección, vocabulario y nombres adaptados. No se usa ningún video, imagen ni instrucción de pago de MoveKit.
- Animaciones con [three.js](https://threejs.org) (licencia MIT, ver `LICENSE-three.txt`).
- Valores nutricionales de USDA SR Legacy, tomados de tempo-food-db, de TempoLife ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es)), con nombres, porciones y platillos adaptados para esta app.
- Productos de marca (`prod.js`) de [Open Food Facts](https://mx.openfoodfacts.org), base de datos bajo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), limpiada y resumida. `prod.js` se comparte bajo esa misma licencia. Los nombres de productos de 3B vienen de su catálogo público, y sus valores son estimados. Las proteínas X-Gear vienen de [x-gear.com.mx](https://x-gear.com.mx).

## Regenerar los alimentos

`datos/` tiene las listas y los programas que generan `alim.js`, `platos.js` y `prod.js`. El orden es `alim.py`, `plat.py`, `menus.py` (genera `menus.js`), `prote.py` (resume las proteínas), `base.js` y `prod.py`; cada uno explica al inicio qué archivos recibe.
