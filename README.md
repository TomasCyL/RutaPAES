# Ruta PAES 2027

App para preparar la PAES desde el celular: misiones diarias, racha y niveles, temario con lecciones, calendario de estudio y descanso, ensayos simulados con cronómetro, cuaderno de errores, desafíos especiales y un tutor con IA que explica cada error.

Se publica gratis con GitHub Pages y se instala en el teléfono como una app. El tutor usa la API de Claude a través de un intermediario (Cloudflare Worker) que guarda la clave, de modo que en este repositorio no hay ningún secreto.

## Qué hay en la carpeta

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | La app completa |
| `tutor.js` | Conecta la app con tu Worker |
| `oficiales.js` | Ensayos oficiales del DEMRE: enlace a cada prueba, clave oficial y tabla de puntaje (las preguntas no se copian: se abren en demre.cl) |
| `tests/oficiales.test.js` | Revisa las claves y tablas cargadas (`node tests/oficiales.test.js`) |
| `manifest.webmanifest`, `sw.js`, `icons/` | Permiten instalarla y abrirla sin conexión |
| `worker/worker.js` | El intermediario: guarda la clave de la API y el avance en la nube |

## Paso 1. Publicar la app en GitHub Pages

1. Crea un repositorio nuevo en GitHub, por ejemplo `ruta-paes`. Puede ser público: no contiene claves.
2. Sube todo el contenido de esta carpeta a la rama `main`.
3. En el repositorio entra a **Settings → Pages**, elige publicar desde la rama `main`, carpeta raíz, y guarda.
4. En uno o dos minutos la app queda en `https://TU-USUARIO.github.io/ruta-paes/`.

## Paso 2. Crear la clave de la API

1. Entra a la consola de la API de Claude (console.anthropic.com), con una cuenta distinta de la suscripción de Claude: la API se paga por uso.
2. Carga saldo y **fija un tope de gasto mensual**.
3. Crea una clave de API y cópiala. No la pegues en la app ni en GitHub.

## Paso 3. Crear el Worker (el intermediario)

1. Crea una cuenta gratuita en Cloudflare y un Worker nuevo, por ejemplo `ruta-paes-tutor`.
2. Reemplaza el código del Worker por el contenido de `worker/worker.js` y publícalo.
3. En la configuración del Worker agrega dos **secretos**:
   - `ANTHROPIC_API_KEY`: la clave del paso 2.
   - `CODIGO`: un código de acceso que inventas tú (largo, sin espacios). Es lo que impide que otra persona use tu clave.
4. Opcional: agrega la variable `ORIGEN` con `https://TU-USUARIO.github.io` para que el Worker solo acepte llamadas desde tu app.
5. Para guardar el avance en la nube: crea un almacén **KV** en Cloudflare (cualquier nombre) y enlázalo al Worker con el nombre de variable `AVANCE`. Sin este paso todo funciona igual, pero el avance queda solo en el teléfono.
6. Anota la dirección del Worker, del tipo `https://ruta-paes-tutor.TU-CUENTA.workers.dev`.

Si prefieres la línea de comandos: dentro de `worker/` ejecuta `npx wrangler deploy`, y luego `npx wrangler secret put ANTHROPIC_API_KEY` y `npx wrangler secret put CODIGO`.

## Paso 4. Instalar en el celular y conectar el tutor

1. Abre la dirección del paso 1 en el teléfono.
   - Android (Chrome): menú → **Instalar app** o **Agregar a pantalla principal**.
   - iPhone (Safari): botón Compartir → **Agregar a inicio**.
2. Abre la app: pide el correo de quien estudia. La primera vez en cada equipo pide también el código de acceso. Con **Recordar mi correo en este equipo** marcado, la próxima vez entra directo. Arriba se ve el correo conectado.

Sin este paso la app igual funciona, pero solo con unas pocas preguntas de muestra y sin tutor ni ensayos simulados.

## Paso 5. Ver el avance desde tu equipo

1. Abre la misma dirección de la app en tu teléfono o computador.
2. En **Progreso → Ajustes** pega la misma dirección del Worker y el mismo código, marca **Este dispositivo solo mira el avance** y toca **Guardar y probar**.
3. Cada vez que abras la app verás el avance más reciente: racha, aciertos por eje, materias a repasar, ensayos y logros. Lo que toques en ese equipo no cambia el avance de tu hijo.

## Cosas que conviene saber

- **El avance se guarda en el teléfono y en la nube** (si creaste el almacén `AVANCE`). Se sube solo unos segundos después de cada respuesta. Está pensado para un solo estudiante: si dos teléfonos practican con el mismo Worker, gana el último que guardó. En Ajustes también hay un respaldo manual.
- **Costo.** Cada ronda, lección, explicación y ensayo consume API. Los ensayos completos son lo más caro (más de una docena de llamadas). Revisa el gasto en la consola las primeras semanas.
- **Modelos.** El Worker usa `claude-opus-5-5` para preguntas y explicaciones, y `claude-sonnet-5-5` para tareas rápidas. Se pueden cambiar con las variables `MODELO` y `MODELO_RAPIDO`.
- **Las preguntas las escribe la IA** imitando el estilo de la PAES; no son preguntas oficiales del DEMRE. Las oficiales se rinden desde el PDF con la tarjeta "Ensayo oficial en PDF".
- **Notificaciones.** Esta versión no envía recordatorios al teléfono.
- **Actualizar la app.** Sube los archivos nuevos al repositorio; el teléfono toma la versión nueva al abrir la app con conexión.
