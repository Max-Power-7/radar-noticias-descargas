# Radar de Noticias · Descargas

Aquí se publican las descargas de **Radar de Noticias** para Windows y Android. La app reúne las noticias de los medios de Bolivia en un solo lugar y las ordena por cercanía. Primero va **tu ciudad** (la reconoce por tu ubicación o la eliges entre los 339 municipios), luego los municipios vecinos, el departamento, el país y el mundo.

**Página de la app: [max-power-7.github.io/radar-noticias-descargas](https://max-power-7.github.io/radar-noticias-descargas/)**

Este repositorio solo contiene las descargas, que están en [Releases](https://github.com/Max-Power-7/radar-noticias-descargas/releases). El código se mantiene en otro repositorio.

## Qué descargar

| App | Archivo | Para | Estado |
| --- | --- | --- | --- |
| **Escritorio** | `RadarNoticias-Instalador-<versión>.exe` | PC con **Windows 10 u 11 de 64 bits** (unos 2 MB; instalado ocupa 4 MB). | [Descargar la versión 0.6.0](https://github.com/Max-Power-7/radar-noticias-descargas/releases/tag/escritorio-v0.6.0) |
| **Android** | `RadarNoticias-<versión>.apk` | Celulares con **Android 7 o superior** (42 MB). No necesita la PC. | [Descargar la versión 1.3.0](https://github.com/Max-Power-7/radar-noticias-descargas/releases/tag/android-v1.3.0) |

Cada app tiene sus propias versiones. Las etiquetas de la app de escritorio empiezan con `escritorio-v` y las de Android con `android-v`. La tabla de arriba siempre apunta a la última versión de cada una.

## Qué hace

- **Una sola portada para todos los medios:** 114 medios de los 9 departamentos: diarios como El Deber, La Razón, Los Tiempos u Opinión, canales como Unitel, Red Uno o ATB, radios, agencias y portales digitales, también de municipios como Montero, El Alto, Punata o Yacuiba.
- **Ordena por cercanía:** lo de tu ciudad primero, y si viajas se adapta. Muestra la zona o el municipio de cada noticia. También marca el tema y las alertas (cortes, bloqueos, incendios, clima…). Si varios medios publican la misma historia, la une en una sola.
- **«La edición»:** todas las noticias por secciones, como un diario impreso. Tiene búsqueda por titular o contenido, filtros por fecha, cercanía, tema, medio y departamento, varios órdenes y páginas.
- **«El patio»:** un repartidor en bicicleta lanza al césped las noticias nuevas de hoy. Recogerlas solo las marca como vistas. Tiene sonidos de aves y grillos y una radio lofi según la hora, que en Android suena en toda la app. Todo se puede apagar.
- **«Rutas»:** bloqueos, derrumbes, crecidas y cierres en las carreteras, leídos de las noticias, en un mapa con su estado (activo, sin confirmar, riesgo o levantado), la hora del último dato y cuántos medios los reportan. En **«Mi ruta»** guardas viajes como Montero → Santa Cruz de la Sierra y el radar avisa solo si algo los afecta. Enlaza el [mapa oficial de la ABC](https://transitabilidad.abc.gob.bo/) para confirmar antes de viajar: el radar nunca dice que una ruta está libre, solo que no hay reportes.
- **Noticias ocultas:** las que ocultas van a su propia sección, donde puedes verlas y volver a mostrarlas.
- **Compartir** por WhatsApp, Facebook, X, Telegram o correo, siempre con el enlace original del medio.
- **Avisos** opcionales, en Windows o en el teléfono, para lo que pasa en tu ciudad, las alertas del departamento y tus rutas guardadas.
- Temas claro, atardecer y oscuro que cambian solos según la hora.

Se inspira en los diarios impresos de siempre y en el canillita que dejaba el periódico en el patio de la casa.

## Cómo instalar la app de escritorio

1. Descarga `RadarNoticias-Instalador-<versión>.exe` de la [versión de escritorio más reciente](https://github.com/Max-Power-7/radar-noticias-descargas/releases/tag/escritorio-v0.6.0).
2. Ábrelo con doble clic. Windows puede mostrar «Windows protegió su PC» porque el instalador no tiene una firma comercial. Elige **Más información → Ejecutar de todas formas**.
3. Marca si quieres que el radar se encienda al iniciar Windows y pulsa **Instalar**. No pide permisos de administrador.
4. El radar se enciende y se abre en tu navegador (`http://localhost:4700`).

Después:

- El acceso **«Radar de Noticias»** del escritorio abre un panel con un **interruptor** para encenderlo y apagarlo. Apagado, no busca noticias; las que ya juntó siguen guardadas.
- Con el radar encendido, cerrar el panel lo deja junto al reloj de Windows.
- El radar te avisa cuando hay una versión nueva y se actualiza con el botón **Actualizar ahora** (desde la 0.6.0). Si tienes una anterior, instala esta encima. Conserva tus noticias.
- Para desinstalar: **Configuración › Aplicaciones › Aplicaciones instaladas › Radar de Noticias**.

## Cómo instalar la app de Android

1. Desde el teléfono, descarga `RadarNoticias-<versión>.apk` de la [versión de Android más reciente](https://github.com/Max-Power-7/radar-noticias-descargas/releases/tag/android-v1.3.0) y ábrelo.
2. Android pedirá permiso para instalar apps desde el navegador, porque no viene de Google Play. Actívalo solo para esta vez.
3. Abre la app y elige si quieres usar tu ubicación o tu ciudad de la lista. Las primeras noticias aparecen en segundos y la primera búsqueda completa tarda alrededor de un minuto.

La app te avisa cuando hay una versión nueva y la descarga ahí mismo (también desde **Ajustes › Buscar actualizaciones**). Conserva tus noticias.

## Comprobar el archivo

En las notas de cada versión está la huella SHA-256 del archivo, para comprobar que no se modificó. En PowerShell se calcula con `Get-FileHash .\RadarNoticias-Instalador-<versión>.exe`.

## Por qué se instala

El radar corre **en tu computadora o en tu teléfono, con tu conexión**. Varios medios bloquean a los servidores en la nube, así que una página en internet no podría leerlos. Por eso:

- no hay cuentas ni se piden datos personales;
- no se envía nada a servidores del radar: tus noticias, marcas y preferencias se quedan en tu equipo;
- tu ubicación es opcional y solo sirve para reconocer tu municipio: el cálculo se hace en tu equipo y las coordenadas no se guardan ni se envían al radar;
- lo que sale de tu equipo son las consultas a los canales públicos de los medios, como las haría tu navegador, y la consulta a este repositorio para saber si hay una versión nueva.

## Aviso

Las noticias, fotos y marcas pertenecen a cada medio. El radar solo muestra el titular, la bajada y la imagen que cada medio publica en sus canales públicos (RSS, sitemaps de noticias y páginas de últimas noticias), y siempre enlaza a la nota original, que es también lo que se comparte. No está afiliado a ninguno de esos medios. Si un medio no desea aparecer, puede pedirlo abriendo un _issue_ en este repositorio, y su fuente se desactivará en la siguiente versión.

## Créditos

Idea y desarrollo: [**Jean Paul Luna Flores**](https://portafolio-jean-paul.onrender.com/). Hecho con **Claude Code · Claude Opus 5.5 y 5.6**. Municipios y coordenadas: [GeoNames](https://www.geonames.org/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es)) y [Wikidata](https://www.wikidata.org/) (CC0).

Todos los derechos reservados. Windows es una marca de Microsoft Corporation; Android es una marca de Google LLC.
