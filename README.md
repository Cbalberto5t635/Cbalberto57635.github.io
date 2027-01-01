# Espacio Rosado para Marianita

Sitio estático sin compilación. La portada es `index.html` y la caja musical está en `cajita.html`. Los estilos, scripts, fuentes, fotos e ilustraciones se cargan desde el propio sitio.

## Publicar en GitHub Pages

1. Extrae `Espacio-Rosado.zip`. Si usas los archivos sueltos, selecciona únicamente `index.html`, `cajita.html`, `assets`, `css` y `js`.
2. Arrastra el contenido al repositorio y guarda los cambios. Deja `index.html` en la raíz. Excluye la referencia original, el ZIP y cualquier respaldo del diario.
3. En la configuración de Pages selecciona la rama que contiene los archivos y la carpeta raíz. Abre el sitio mediante HTTPS.

Las fotos y el MP3 serán accesibles para los visitantes. Revisa el consentimiento para compartir las fotos y los permisos de publicación de la música antes de subirlos.

## Música de fondo

Las seis canciones de cbalberto están en `assets/musica`. El reproductor de la esquina permite pausar, avanzar, elegir una pista tocando el título y ajustar el volumen. Si el navegador bloquea el inicio automático, toca la página o el botón de reproducción. Se recuerdan la pausa, el volumen y la pista seleccionada. El botón Sans reproduce el sonido original de `assets/sans.mp3`. Mantenlo pulsado para repetirlo.

## Notitas en el tablón

Toca el montón de papeles debajo del tablón para escribir hasta 1400 caracteres. Guarda la nota y ábrela de nuevo para ampliarla, editarla, quitarla o compartirla.

Con solo GitHub Pages las notas se guardan localmente. Para que la otra persona reciba una, pulsa **Compartir** y envíale el enlace. Se puede abrir y guardar en otro navegador. Es una copia del mensaje en ese momento. Cualquiera con el enlace puede leerlo. Los enlaces largos pueden acortarse en algunas apps. El diario privado va por separado.

### Sincronización opcional

El servicio de `servicio/worker.mjs` queda fuera del ZIP de GitHub Pages. Si quieres que ambos vean los mensajes automáticamente, puedes alojarlo en Cloudflare Workers con una base de datos D1. La base almacena el texto de las notas compartidas. Quien administre el servicio o conozca la clave podrá leerlas. No uses la contraseña del diario.

1. Crea una [base D1 y un Worker](https://developers.cloudflare.com/d1/get-started/). En el editor del Worker pega el contenido de `servicio/worker.mjs`. Conecta la base D1 al Worker con el nombre de enlace `DB`. La tabla se crea al primer acceso autorizado.
2. En el Worker configura la variable `ORIGEN` con el origen exacto del sitio publicado, por ejemplo `https://tuusuario.github.io`, sin ruta ni barra final. Añade [un secreto](https://developers.cloudflare.com/workers/configuration/secrets/) llamado `CLAVE` con una clave aleatoria de 24 o más letras y números. Compártela solo entre ustedes. Publica el Worker.
3. En `js/notitas.js`, al inicio, coloca la URL pública HTTPS del Worker entre las comillas de `const api=''`. Sube el archivo actualizado al repositorio. Nunca pongas la clave en GitHub.
4. Ambos pueden introducir la clave debajo del tablón y pulsar **Ver tablón compartido**. Las notas de ese modo se sincronizan al recuperar el foco, cada 45 segundos mientras la pestaña esté visible o con **Actualizar**. La clave se mantiene en memoria hasta volver al modo local o recargar. Las notas locales anteriores no se suben automáticamente.

## Actualizar la aplicación

En las primeras líneas de `js/inicio.js`, pega el enlace de descarga de cada versión entre las comillas de `url`. También puedes incluir un instalador dentro de `assets` y escribir su ruta relativa. La entrada superior es la versión destacada. Mientras la dirección esté vacía se muestra «Descarga pendiente». Las fechas se conservaron del historial original.

## Personalizar el sitio

- Edita el saludo y los textos de las notas en `index.html`. Cada nota informativa tiene una plantilla con el mismo identificador que su atributo `data-note`.
- Sustituye las imágenes de `assets/fotos` conservando sus nombres. Para cambiar su orden edita las listas de `pics` en `js/inicio.js`.
- La cajita tiene seis melodías. Para agregar otra, copia el MP3 a `assets` y añade un elemento `<option value="archivo.mp3">Nombre de la melodía</option>` dentro del selector `melody` en `cajita.html`. Actualiza también la cantidad en el post-it de `index.html`.
- Las licencias de Nunito y Fraunces se incluyen en `assets/fonts`.

## Diario

La primera vez, crea una contraseña larga y única. Escribe o dibuja y pulsa **Guardar hoja** antes de cambiar de entrada. **Cerrar con llave** bloquea el diario. Al cerrar la ventana también se bloquea.

El navegador guarda el diario en almacenamiento local con AES-GCM de 256 bits y una clave derivada con PBKDF2-SHA-256. El sitio no envía las entradas ni la contraseña a un servidor. Cualquier persona con acceso a una sesión desbloqueada puede verlas. El cifrado tampoco protege frente a cambios maliciosos en el código del sitio o en el dispositivo.

Descarga una **Copia cifrada** con regularidad. Conserva el JSON fuera del repositorio. Para recuperarlo, elige **Restaurar una copia cifrada** en la pantalla de acceso e introduce la contraseña original. Restaurar sustituye el diario local. No se puede recuperar una contraseña olvidada.

El almacenamiento tiene espacio limitado y depende del navegador, el perfil y la dirección de la página. No se sincroniza entre equipos. Evita el modo privado y haz una copia antes de cambiar de dirección, borrar datos o cambiar de dispositivo. Para probar el diario localmente usa localhost. Abre siempre la dirección publicada para tus entradas reales.