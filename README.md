<div align="center">

<img src="assets/banner.svg" alt="Solar System 3D · Exploded View" width="100%">

# Sistema Solar 3D · Vista Explosionada

**Explorador 3D interactivo del Sistema Solar con despiece técnico, anatomía interna de cada astro, comparador de tamaños y modo presentación.**
Sin build, sin imágenes externas: todo se genera en el navegador con Three.js y `<canvas>`.

[Demo en vivo](https://TU-USUARIO.github.io/solar-system-3d-exploded/) · [English](#english) · [Licencia MIT](LICENSE)

![Three.js](https://img.shields.io/badge/Three.js-r160-000000?logo=threedotjs)
![WebGL](https://img.shields.io/badge/WebGL-2.0-990000?logo=webgl)
![ES Modules](https://img.shields.io/badge/ES%20Modules-sin%20build-f7df1e?logo=javascript&logoColor=000)
![i18n](https://img.shields.io/badge/idiomas-ES%20%2F%20EN-8cc8ff)
![License](https://img.shields.io/badge/licencia-MIT-green)

</div>

---

## Capturas

| Anatomía del astro | Vista explosionada del sistema |
| --- | --- |
| ![Anatomía de la Tierra](assets/screenshot-anatomy.jpg) | ![Vista explosionada](assets/screenshot-exploded.jpg) |

| Comparador de tamaño | Imagen para redes (Open Graph) |
| --- | --- |
| ![Comparador Sol vs Tierra](assets/screenshot-compare.jpg) | ![Open Graph](assets/og-image.png) |

## Características

### Escena y realismo
- **Sol** con shader de plasma animado (ruido simplex 3D), oscurecimiento de limbo, corona y *bloom* cinematográfico (`UnrealBloomPass`). Es la fuente de luz que define el día y la noche de cada planeta.
- **8 planetas + Plutón** con órbitas elípticas reales (excentricidad, inclinación, nodo y perihelio) y la 2.ª ley de Kepler. Al abrir la app, las posiciones se aproximan a la fecha actual.
- **Lunas**: la Luna, las 4 galileanas (Ío, Europa, Ganímedes y Calisto) y Titán, en el plano ecuatorial de su planeta. Sus periodos guardan la proporción real entre ellas.
- **Texturas 100 % procedurales**:
  - **Tierra**: continentes, océanos con reflejo especular, casquetes, nubes y luces nocturnas que aparecen solo en el lado oscuro.
  - **Júpiter**: bandas y Gran Mancha Roja.
  - **Rocosos**: Marte con cráteres, casquetes y Valles Marineris; también Mercurio, Venus, Plutón (con su «corazón») y cada luna.
- **Atmósferas y fenómenos dinámicos**:
  - Atmósferas con efecto Fresnel.
  - Auroras polares animadas en la Tierra y Júpiter.
  - Flujo zonal en las nubes de la Tierra y las bandas de Júpiter (*flow map*).
- **Anillos**:
  - Saturno tiene la división de Cassini y la de Encke.
  - Saturno proyecta su sombra sobre sus anillos, y los anillos sobre el globo.
  - Urano tiene anillos finos.
- **Fondo**:
  - Cinturón de asteroides con unos 2 500 `InstancedMesh`.
  - Unas 9 000 estrellas con temperatura de color.
  - Vía Láctea y nebulosas procedurales.

### Vista explosionada
- **Modo Sistema**: un slider de 0 a 100 % y el botón *Separar / Ensamblar* separan órbitas, planetas y cinturón en niveles verticales y radiales, como un diagrama de ingeniería. Lo acompañan:
  - Eje eclíptico, líneas guía, proyecciones al plano y «órbitas fantasma».
  - Etiquetas técnicas con nivel y distancia en UA.
- **Modo Anatomía** (Sol, 8 planetas, Plutón y Luna):
  - Muestra las capas internas reales en un corte con cuña abierta: núcleo interno y externo, manto, corteza, atmósfera y anillos A, B y C.
  - El slider separa las capas a lo largo de un eje.
  - Al hacer clic en una capa se abre su ficha técnica: composición, temperatura, espesor y dato clave.

### Presentación y venta
- **Cámara cinematográfica**:
  - Transiciones suaves y seguimiento orbital.
  - Iluminación 3/4 lateral en los planos cerrados y *bloom* que se reduce dinámicamente para leer los detalles.
- **Recorrido automático**: va por los 10 astros principales con barra de progreso.
- **Comparador de tamaño**: muestra 2 astros lado a lado con la proporción real de diámetros, por ejemplo el Sol frente a la Tierra (109×) o Júpiter frente a la Tierra.
- **Audio ambiental generativo** con Web Audio API, sin archivos y apagado por defecto. Incluye micro-sonidos al seleccionar, separar y capturar.
- **Modo proyector** (tecla `H`): oculta toda la interfaz y entra en pantalla completa.
- **Captura PNG en HD**: genera una imagen limpia de hasta 3840 px de ancho.
- **Bilingüe ES / EN**: interfaz, etiquetas, fichas y capas. Se puede elegir con `?lang=en`.
- **Responsivo y táctil**: paneles colapsables, gestos de giro y pellizco, y adaptación a proyectores y pantallas grandes.
- **Calidad adaptativa**: si los FPS bajan, se reduce la resolución interna automáticamente.

## Atajos de teclado

| Tecla | Acción | Tecla | Acción |
| --- | --- | --- | --- |
| `0`–`9` | Sol … Plutón | `X` | Separar / Ensamblar |
| `Espacio` | Pausa / reanudar | `A` | Anatomía del astro enfocado |
| `T` | Recorrido automático | `C` | Comparador de tamaño |
| `Esc` / `R` | Vista general | `P` | Captura PNG en HD |
| `O` / `L` / `E` | Órbitas / Etiquetas / Escala visual | `M` | Audio ambiental |
| `H` | Modo proyector | | |

## Stack

- [Three.js r160](https://threejs.org/) desde CDN mediante **Import Map**, sin `npm` ni *bundler*.
- `OrbitControls`, `EffectComposer`, `UnrealBloomPass`, `OutputPass` y `CSS2DRenderer`.
- Shaders GLSL propios: plasma solar, atmósfera Fresnel, sombra de anillos, auroras y *flow map*.
- Web Audio API, Canvas 2D, CSS moderno (`backdrop-filter`, `color-mix`) y Google Fonts (Inter, Space Grotesk y JetBrains Mono).

## Estructura

```
solar-system-3d-exploded/
├── index.html                    # SEO, Open Graph, import map y marcado de la UI
├── css/
│   └── styles.css                # Estética glassmorphism, responsivo y modo proyector
├── js/
│   ├── main.js                   # Renderizador, cámara, bucle y orquestación
│   ├── data/
│   │   └── solarData.js          # Datos bilingües: astros, lunas, capas y textos de UI
│   ├── textures/
│   │   └── proceduralTextures.js # Perlin 3D y todas las texturas <canvas>
│   ├── scene/
│   │   ├── shaders.js            # GLSL: Sol, atmósfera, anillos, auroras y flow map
│   │   ├── buildSolarSystem.js   # Sol, planetas, lunas, anillos, fondo y cinturón
│   │   ├── buildExplodedLayers.js# Vista explosionada (sistema) y anatomía (capas)
│   │   └── sizeComparator.js     # Comparador a escala real (render con scissor)
│   ├── audio/
│   │   └── spaceAudio.js         # Ambiente y efectos sintetizados
│   └── ui/
│       └── hudController.js      # HUD, paneles, idioma, comparador y notificaciones
├── assets/
│   ├── favicon.svg
│   ├── banner.svg                # Banner del README / social preview de GitHub
│   ├── og-image.png              # Imagen Open Graph 1200×630 (render real de la app)
│   └── screenshot-*.jpg
├── README.md
├── LICENSE
└── .gitignore
```

## Demo local

El proyecto usa **módulos ES**, así que necesita un servidor HTTP. Si abres `index.html` con doble clic, el navegador bloquea los imports y la pantalla de carga muestra un aviso.

```bash
# Opción 1: Node
npx serve .

# Opción 2: Python 3
python3 -m http.server 8080
# → abre http://localhost:8080
```

Necesitas conexión a internet en la primera carga, para Three.js y las tipografías. No hay dependencias que instalar.

## Publicar en GitHub Pages

1. Crea un repositorio, por ejemplo `solar-system-3d-exploded`, y sube el contenido de esta carpeta a la raíz:
   ```bash
   git init
   git add .
   git commit -m "Sistema Solar 3D · Vista Explosionada"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/solar-system-3d-exploded.git
   git push -u origin main
   ```
2. En GitHub ve a **Settings → Pages → Build and deployment**. Elige **Source: Deploy from a branch**, rama `main` y carpeta `/ (root)`, y pulsa **Save**.
3. En 1 o 2 minutos estará en `https://TU-USUARIO.github.io/solar-system-3d-exploded/`.
4. **Open Graph**: en `index.html` reemplaza `TU-USUARIO` en `og:image`, `og:url` y `twitter:image`. Las redes sociales necesitan URLs absolutas.
5. *(Opcional)* Para la vista previa social del repositorio, ve a **Settings → General → Social preview** y sube `assets/og-image.png`. También puedes exportar `banner.svg` a PNG.

### Vercel / Netlify
Es un sitio estático sin build:
- **Vercel**: *Add New → Project*, importa el repo, *Framework Preset: Other* y deja vacíos el *Build Command* y el *Output Directory*.
- **Netlify**: arrastra la carpeta a [app.netlify.com/drop](https://app.netlify.com/drop) o conecta el repo con *Publish directory* `.`.

## Personalización

- **Datos y textos**: todo está en `js/data/solarData.js`, en las fichas `INFO`, las capas `LAYERS`, las lunas `MOONS` y los textos de interfaz `UI`. Para añadir un idioma, duplica los bloques `es`/`en`.
- **Escala y distancias**: en `DEFS`, `a` es la distancia visual, `vis` el radio con escala visual y `rel` el diámetro relativo a la Tierra.
- **Velocidad base**: `DAYS_PER_SEC` en `js/main.js`. Con 1×, un año terrestre dura unos 2 minutos.
- **Marca**: cambia los colores en `:root` de `css/styles.css` y el autor en `index.html` y `LICENSE`.

## Notas de precisión

- Las distancias y tamaños están comprimidos para que todo quepa en pantalla. Con la **Escala visual** apagada, los planetas guardan proporción de diámetro entre sí; el Sol queda reducido. El **Comparador** sí usa la proporción real exacta.
- En el modo Anatomía, las capas delgadas como la corteza o la fotosfera se exageran para que sean visibles. Los valores marcados con «est.» son estimaciones científicas.
- El número de lunas cambia con frecuencia. Los valores reflejan los anuncios del Minor Planet Center hasta abril de 2026: Júpiter 115, Saturno 292, Urano 29 y Neptuno 16.
- Los periodos de las lunas de los gigantes se ralentizan ×5 (`MOON_TIME_SCALE`) para que se aprecie su movimiento; las proporciones entre ellas se mantienen.

## Compatibilidad

Funciona en Chrome, Edge, Firefox y Safari recientes con WebGL 2. En equipos modestos, la calidad adaptativa baja la resolución interna para mantener la fluidez.

---

<a id="english"></a>
## English

**Solar System 3D · Exploded View** is an interactive, build-free Three.js explorer of the Solar System, fully bilingual (ES/EN). Switch the language with the ES/EN button or `?lang=en`.

- Procedural textures only (no external images), animated plasma Sun with bloom, Fresnel atmospheres, polar auroras, flowing cloud bands, Saturn ring shadows, 2,500 instanced asteroids, the Moon, the Galilean moons and Titan.
- **Exploded view.** *System mode* stacks orbits, planets and the belt into engineering-style levels with technical guide lines. *Anatomy mode* shows a cutaway of each body's real internal layers, separates them along an axis, and opens a technical card for any layer you click.
- Cinematic camera, guided tour, **true-scale size comparator**, generative ambient audio (Web Audio API, off by default), **projector mode** (`H`), **HD PNG capture** (`P`), touch support and adaptive quality.

**Run locally:** `npx serve .` or `python3 -m http.server`, then open `http://localhost:8080`.
**Deploy:** push to GitHub, then *Settings → Pages → Deploy from a branch → main / root*. Replace `TU-USUARIO` in the Open Graph tags with your GitHub username.

## Licencia / License

[MIT](LICENSE). Úsalo, modifícalo y véndelo libremente conservando el aviso de copyright.
Datos de referencia: NASA Planetary Fact Sheets, NASA Science y Minor Planet Center.
"# sistema_solar" 
