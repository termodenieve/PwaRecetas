# Notas de Cocina PWA

Abre el proyecto mediante HTTPS o un servidor en localhost. No uses doble clic sobre index.html: el service worker requiere un origen seguro.

## Probar localmente

Desde esta carpeta, ejecuta `python -m http.server 8080` y visita http://localhost:8080. No requiere instalación de dependencias ni compilación.

## Publicar

Sube los archivos de esta carpeta a la raíz de un repositorio público llamado `pwa-notas-recetas`. En GitHub, selecciona Settings → Pages → Deploy from a branch → main → / (root). Las rutas relativas también permiten servirla en un subdirectorio.

En Netlify puedes arrastrar esta carpeta a la opción de despliegue manual. En Vercel importa el repositorio como proyecto estático, sin comando de compilación y con directorio de salida raíz.

## Verificación manual

1. Abre la URL con conexión y espera “Lista para usar sin conexión” en Guía de cocina.
2. Guarda una receta, búscala por título e ingrediente y prueba las categorías.
3. Recarga para comprobar la persistencia. Abre y elimina una receta.
4. En DevTools → Application revisa Manifest, Service Workers y Cache Storage. Activa Offline en Network y recarga; comprueba el recetario y el conversor.
5. Comprueba 1 taza = 240 ml, 1 onza = 28.35 g y 32 °F = 0 °C.
6. Instala desde Guía de cocina o el menú del navegador. En iOS usa Compartir → Agregar a pantalla de inicio. La disponibilidad depende del navegador.

Las dos recetas de ejemplo se crean solo cuando aún no existe la clave de almacenamiento. Una lista vacía no vuelve a cargarlas. Las notas se guardan por navegador y origen: cambiar de dominio no las transfiere. No hay sincronización ni respaldo remoto.

Al actualizar archivos, incrementa `recetario-cache-v1` en service-worker.js. Cierra las pestañas anteriores para activar la nueva versión.

## Descripción para entrega (6 líneas)

Notas de Cocina PWA es una libreta digital personal para guardar y consultar recetas.
Permite crear, buscar, filtrar y eliminar notas que persisten mediante localStorage.
Incluye un conversor de medidas y una tabla de equivalencias disponibles sin conexión.
El manifest define los iconos de 192 y 512 píxeles y la presentación standalone.
Un service worker guarda los archivos estáticos con una estrategia Cache First.
Tras la primera carga completa, el recetario y sus herramientas funcionan sin internet.
