/* Generado por landing/scripts/construir.mjs desde public/. No editar aquí. */
import { sonidos } from "./sonidos.js";

/**
 * «El patio»: la vista ilustrada del radar. Un repartidor en bicicleta pasa
 * por la calle y lanza un periódico enrollado al patio por cada noticia
 * nueva. Cada periódico lleva una cinta del color de su cercanía (tu ciudad,
 * área metropolitana, departamento, Bolivia, mundo) y los de tu ciudad son
 * más gruesos. Al hacer clic en uno se despliega la noticia.
 *
 * Toda la escena es un SVG dibujado por código (sin imágenes): cielo con sol
 * o luna según el tema, casas vecinas con techo de teja, un toborochi en
 * flor, la catedral a lo lejos, la calle, la cerca y el césped.
 *
 * Coordenadas: viewBox de 1200 × 620. El SVG usa «xMidYMax slice», así que
 * en pantallas angostas se recortan los costados; los periódicos se ubican
 * solo dentro de la parte visible (ver zonaVisible()).
 */

const NS = "http://www.w3.org/2000/svg";
const ANCHO = 1200;
const ALTO = 620;

/** Franja del césped donde caen los periódicos. */
const CESPED = { arriba: 466, abajo: 578 };
/** Altura del manubrio de la bicicleta, desde donde sale cada lanzamiento. */
const ALTURA_LANZAMIENTO = 268;
/** Velocidad del repartidor, en unidades del viewBox por segundo. */
const VELOCIDAD = 300;

/** Tamaño relativo del periódico según la cercanía de la noticia. */
const GROSOR = { ciudad: 1.3, metropolitana: 1.15, departamento: 1.05, nacional: 0.95, internacional: 0.82 };

const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");

/** Crea un elemento SVG con atributos. */
function el(nombre, atributos = {}, padre) {
    const nodo = document.createElementNS(NS, nombre);
    for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, valor);
    if (padre) padre.appendChild(nodo);
    return nodo;
}

/** Número pseudoaleatorio estable a partir de un entero (misma noticia → misma inclinación). */
function azar(semilla) {
    const x = Math.sin(semilla * 9301 + 49297) * 233280;
    return x - Math.floor(x);
}

/** Escena fija: se dibuja una sola vez. */
function dibujarEscena() {
    const estrellas = Array.from({ length: 38 }, (_, i) => {
        const x = Math.round(azar(i + 1) * ANCHO);
        const y = Math.round(azar(i + 101) * 200);
        const r = (azar(i + 201) * 1.4 + 0.6).toFixed(1);
        return `<circle cx="${x}" cy="${y}" r="${r}" data-estilo="animation-delay:${(azar(i + 301) * 4).toFixed(1)}s"/>`;
    }).join("");
    // Copa del toborochi: tres tonos de rosa en forma de sombrilla ancha.
    const tonos = ["#f06fa5", "#f48fb8", "#f9b8d3"];
    const flores = Array.from({ length: 130 }, (_, i) => {
        const angulo = azar(i + 401) * Math.PI * 2;
        const distancia = Math.sqrt(azar(i + 501));
        const x = (472 + Math.cos(angulo) * distancia * 100).toFixed(0);
        const y = (104 + Math.sin(angulo) * distancia * 40 - (1 - distancia) * 8).toFixed(0);
        const radio = (azar(i + 601) * 5 + 5).toFixed(0);
        return `<circle cx="${x}" cy="${y}" r="${radio}" data-estilo="fill:${tonos[i % 3]}"/>`;
    }).join("");
    const tablas = Array.from({ length: 31 }, (_, i) => {
        const x = i * 40;
        return `<path d="M${x + 4} 424 V378 l12 -10 l12 10 V424 Z"/>`;
    }).join("");
    // Luciérnagas (solo se ven de noche): sobre el césped y alrededor del toborochi.
    const luciernagas = Array.from({ length: 22 }, (_, i) => {
        const cerca = i < 8;
        const x = Math.round(cerca ? 380 + azar(i + 901) * 200 : azar(i + 901) * ANCHO);
        const y = Math.round(cerca ? 90 + azar(i + 951) * 150 : 430 + azar(i + 951) * 170);
        const demora = (azar(i + 991) * 5).toFixed(2);
        return `<circle cx="${x}" cy="${y}" r="2.2" data-estilo="animation-delay:${demora}s,${demora}s"/>`;
    }).join("");
    const matas = Array.from({ length: 46 }, (_, i) => {
        const x = Math.round(azar(i + 701) * ANCHO);
        const y = Math.round(CESPED.arriba - 10 + azar(i + 801) * (ALTO - CESPED.arriba));
        return `<path d="M${x} ${y} l-5 -12 M${x} ${y} l1 -15 M${x} ${y} l6 -11"/>`;
    }).join("");

    return `
    <defs>
      <linearGradient id="g-cielo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" data-estilo="stop-color:var(--cielo-1)"/><stop offset="1" data-estilo="stop-color:var(--cielo-2)"/>
      </linearGradient>
      <linearGradient id="g-cesped" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" data-estilo="stop-color:var(--cesped-1)"/><stop offset="1" data-estilo="stop-color:var(--cesped-2)"/>
      </linearGradient>
      <mask id="m-luna"><rect width="${ANCHO}" height="300" fill="#fff"/><circle cx="1050" cy="80" r="40" fill="#000"/></mask>
      <radialGradient id="g-luz"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="${ANCHO}" height="300" fill="url(#g-cielo)"/>
    <g class="escena__estrellas">${estrellas}</g>
    <g class="escena__astro">
      <circle class="escena__sol" cx="1030" cy="92" r="44"/>
    </g>
    <g class="escena__nubes">
      <g class="nube" data-estilo="--x:0"><ellipse cx="160" cy="70" rx="58" ry="20"/><ellipse cx="195" cy="58" rx="40" ry="22"/><ellipse cx="128" cy="62" rx="30" ry="16"/></g>
      <g class="nube nube--lenta" data-estilo="--x:0"><ellipse cx="720" cy="50" rx="70" ry="18"/><ellipse cx="760" cy="40" rx="42" ry="20"/></g>
    </g>
    <g id="aves" data-estilo="pointer-events:none"></g>
    <!-- Catedral de Santa Cruz a lo lejos -->
    <g class="escena__silueta">
      <rect x="735" y="168" width="34" height="82"/><rect x="835" y="168" width="34" height="82"/>
      <path d="M735 168 q17 -34 34 0 Z M835 168 q17 -34 34 0 Z"/><rect x="749" y="118" width="6" height="18"/><rect x="849" y="118" width="6" height="18"/>
      <rect x="769" y="196" width="66" height="54"/><path d="M769 196 L802 172 L835 196 Z"/>
      <rect x="600" y="212" width="60" height="38"/><rect x="900" y="205" width="80" height="45"/><rect x="990" y="220" width="50" height="30"/>
    </g>
    <!-- Casas vecinas, con techo de teja y galería -->
    <g class="escena__casas">
      <g><rect x="40" y="188" width="230" height="84" class="pared pared--a"/><path d="M28 192 L155 150 L282 192 Z" class="teja"/>
         <rect x="70" y="214" width="34" height="30" class="ventana"/><rect x="200" y="214" width="34" height="30" class="ventana"/><rect x="138" y="222" width="34" height="50" class="puerta"/></g>
      <g><rect x="600" y="196" width="220" height="76" class="pared pared--b"/><path d="M588 200 L710 162 L832 200 Z" class="teja"/>
         <rect x="626" y="220" width="30" height="28" class="ventana"/><rect x="760" y="220" width="30" height="28" class="ventana"/><rect x="694" y="226" width="32" height="46" class="puerta"/>
         <path d="M600 206 H820" class="galeria"/><path d="M612 206 V272 M808 206 V272" class="horcon"/></g>
      <g><rect x="880" y="184" width="250" height="88" class="pared pared--c"/><path d="M868 188 L1005 146 L1142 188 Z" class="teja"/>
         <rect x="910" y="212" width="36" height="30" class="ventana"/><rect x="1060" y="212" width="36" height="30" class="ventana"/><rect x="988" y="220" width="34" height="52" class="puerta"/></g>
    </g>
    <!-- Toborochi en flor (árbol símbolo de Santa Cruz) -->
    <g class="escena__toborochi">
      <path class="tronco" d="M444 272 C 426 244 428 206 450 184 C 458 174 461 156 462 130 L 480 130 C 481 156 484 174 492 184 C 514 206 516 244 498 272 Z"/>
      <path class="tronco__espinas" d="M452 214 l-5 -3 M494 226 l5 -3 M458 246 l-5 -2 M486 200 l5 -3 M470 236 l0 -5"/>
      <path class="rama" d="M466 134 C 450 117 430 110 404 106 M470 132 C 468 112 470 97 474 84 M475 134 C 493 116 515 110 541 108 M463 142 C 440 138 420 142 394 134 M478 142 C 501 138 526 142 550 136"/>
      <g class="flores">${flores}</g>
    </g>
    <!-- Farol -->
    <g class="escena__farol">
      <circle class="luz" cx="560" cy="170" r="70" fill="url(#g-luz)"/>
      <path d="M560 276 V176" class="poste"/><path d="M548 176 h24 l-4 -14 h-16 Z" class="lampara"/>
    </g>
    <rect y="272" width="${ANCHO}" height="16" class="vereda"/>
    <rect y="288" width="${ANCHO}" height="74" class="calle"/>
    <path d="M0 325 H${ANCHO}" class="calle__linea"/>
    <rect y="362" width="${ANCHO}" height="20" class="vereda"/>
    <g id="carril"></g>
    <g class="escena__cerca">${tablas}<rect y="392" width="${ANCHO}" height="7" class="travesano"/><rect y="410" width="${ANCHO}" height="7" class="travesano"/></g>
    <rect y="424" width="${ANCHO}" height="${ALTO - 424}" fill="url(#g-cesped)"/>
    <g class="escena__matas">${matas}</g>
    <!-- Buzón con el contador de periódicos -->
    <g class="escena__buzon" transform="translate(70 332)">
      <rect x="18" y="38" width="8" height="70" class="poste"/>
      <rect x="0" y="6" width="46" height="34" rx="16" class="buzon"/>
      <rect x="44" y="0" width="5" height="24" class="bandera" id="buzon-bandera"/>
      <text x="23" y="30" text-anchor="middle" id="buzon-numero" class="buzon__numero">0</text>
    </g>
    <g class="escena__luciernagas" data-estilo="pointer-events:none">${luciernagas}</g>
    <g id="periodicos"></g>
    <g id="vuelos"></g>`;
}

/** Bicicleta y repartidor (se mueve como un solo grupo). */
function dibujarRepartidor(padre) {
    const g = el("g", { class: "repartidor", id: "repartidor", transform: `translate(-200 0)` }, padre);
    g.innerHTML = `
      <g class="rueda" data-estilo="transform-origin:-34px 330px"><circle cx="-34" cy="330" r="22"/><path d="M-34 308 V352 M-56 330 H-12 M-49 315 L-19 345 M-49 345 L-19 315"/></g>
      <g class="rueda" data-estilo="transform-origin:40px 330px"><circle cx="40" cy="330" r="22"/><path d="M40 308 V352 M18 330 H62 M25 315 L55 345 M25 345 L55 315"/></g>
      <path class="cuadro" d="M-34 330 L-4 330 L26 292 L-14 292 Z M-4 330 L-20 282 M26 292 L40 330 M22 282 L30 282 M26 292 L22 278"/>
      <rect class="canasta" x="30" y="276" width="34" height="18" rx="3"/>
      <path class="canasta__diarios" d="M34 276 l6 -10 h6 l-4 10 M46 276 l6 -11 h6 l-4 11"/>
      <g class="piernas"><path class="pierna pierna--a" d="M-14 262 L-8 296 L-2 330"/><path class="pierna pierna--b" d="M-14 262 L-18 298 L-8 326"/></g>
      <path class="cuerpo" d="M-22 262 Q-24 226 -6 216 L6 220 Q4 244 -2 262 Z"/>
      <path class="bolso" d="M-30 238 h22 v22 h-22 Z"/><path class="bolso__correa" d="M-26 238 L2 218"/>
      <g class="brazo" id="brazo"><path d="M0 224 L22 246 L30 280"/></g>
      <circle class="cara" cx="2" cy="204" r="12"/>
      <path class="gorra" d="M-11 202 a13 12 0 0 1 26 -2 h10 v4 h-36 Z"/>
      <circle class="ojo" cx="8" cy="204" r="1.6"/>`;
    return g;
}

/**
 * Dibuja un periódico enrollado.
 * @param {object} noticia
 * @returns {SVGGElement}
 */
function crearPeriodico(noticia) {
    const escala = GROSOR[noticia.nivel] || 1;
    const g = el("g", {
        class: `periodico-rollo nivel-${noticia.nivel}${noticia.alerta ? " es-alerta" : ""}`,
        tabindex: "0",
        role: "button",
        "aria-label": `${noticia.alerta ? "Alerta. " : ""}${noticia.titulo} (${noticia.fuenteNombre})`,
        "data-id": noticia.id,
    });
    const cuerpo = el("g", { class: "periodico-rollo__cuerpo", transform: `scale(${escala})` }, g);
    el("ellipse", { class: "sombra", cx: 0, cy: 14, rx: 38, ry: 7 }, cuerpo);
    el("rect", { class: "papel", x: -34, y: -11, width: 68, height: 22, rx: 11 }, cuerpo);
    el("path", { class: "renglones", d: "M-24 -4 H18 M-26 1 H22 M-22 6 H14" }, cuerpo);
    el("ellipse", { class: "papel-borde", cx: 31, cy: 0, rx: 6, ry: 11 }, cuerpo);
    el("path", { class: "espiral", d: "M31 -6 a5 6 0 1 1 -1 10 a3 4 0 1 1 1 -7" }, cuerpo);
    el("rect", { class: "cinta", x: -6, y: -12, width: 11, height: 24, rx: 2 }, cuerpo);
    if (noticia.alerta) {
        const marca = el("g", { class: "marca-alerta", transform: "translate(-30 -22)" }, cuerpo);
        el("circle", { r: 9 }, marca);
        el("text", { y: 4, "text-anchor": "middle" }, marca).textContent = "!";
    }
    return g;
}

/**
 * Crea el patio dentro del SVG indicado.
 * @param {{ svg: SVGSVGElement, contenedor: HTMLElement, alAbrir: (n: object) => void, alPasar?: (n: object|null, nodo?: Element) => void }} opciones
 */
export function crearPatio({ svg, contenedor, alAbrir, alPasar = () => {} }) {
    svg.innerHTML = dibujarEscena();
    const capaPeriodicos = svg.querySelector("#periodicos");
    const capaVuelos = svg.querySelector("#vuelos");
    const repartidor = dibujarRepartidor(svg.querySelector("#carril"));
    const brazo = repartidor.querySelector("#brazo");
    const numeroBuzon = svg.querySelector("#buzon-numero");
    const bandera = svg.querySelector("#buzon-bandera");

    /** id → { noticia, nodo, x, y, rotacion } de los periódicos en el césped. */
    const enPatio = new Map();
    /** Lanzamientos pendientes de la pasada en curso. */
    let cola = [];
    let pasada = null;

    /** Parte del viewBox que se ve (con «slice» se recortan los costados en pantallas angostas). */
    function zonaVisible() {
        const r = svg.getBoundingClientRect();
        if (!r.width || !r.height) return { xmin: 60, xmax: ANCHO - 60 };
        const escala = Math.max(r.width / ANCHO, r.height / ALTO);
        const ancho = r.width / escala;
        const xmin = (ANCHO - ancho) / 2;
        return { xmin: Math.max(xmin, 0) + 70, xmax: Math.min(xmin + ancho, ANCHO) - 60 };
    }

    /**
     * Lugares libres del césped en filas escalonadas: primero la fila de
     * adelante (la más cercana a quien mira) y el centro.
     */
    function lugares() {
        const { xmin, xmax } = zonaVisible();
        const filas = [CESPED.abajo - 8, (CESPED.arriba + CESPED.abajo) / 2, CESPED.arriba + 6];
        const paso = 104;
        const resultado = [];
        filas.forEach((y, fila) => {
            const desfase = fila % 2 ? paso / 2 : 0;
            const columnas = [];
            for (let x = xmin + desfase; x <= xmax; x += paso) columnas.push(x);
            const centro = (xmin + xmax) / 2;
            columnas.sort((a, b) => Math.abs(a - centro) - Math.abs(b - centro));
            for (const x of columnas) resultado.push({ x, y });
        });
        return resultado;
    }

    /** Ubica el periódico en su lugar final. */
    function colocar(registro) {
        registro.nodo.setAttribute(
            "transform",
            `translate(${registro.x.toFixed(1)} ${registro.y.toFixed(1)}) rotate(${registro.rotacion.toFixed(1)})`
        );
    }

    /** Actualiza el número del buzón y su bandera. */
    function actualizarBuzon() {
        numeroBuzon.textContent = String(enPatio.size);
        bandera.classList.toggle("arriba", enPatio.size > 0);
    }

    /** Agrega al patio un periódico ya caído (sin animación). */
    function agregar(noticia, lugar) {
        const nodo = crearPeriodico(noticia);
        const semilla = noticia.id;
        const registro = {
            noticia,
            nodo,
            x: lugar.x + (azar(semilla) - 0.5) * 34,
            y: lugar.y + (azar(semilla + 7) - 0.5) * 16,
            rotacion: (azar(semilla + 3) - 0.5) * 50,
        };
        nodo.addEventListener("click", () => alAbrir(noticia));
        nodo.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                alAbrir(noticia);
            }
        });
        nodo.addEventListener("pointerenter", () => {
            sonidos.toque("pasar");
            alPasar(noticia, nodo);
        });
        nodo.addEventListener("pointerleave", () => alPasar(null));
        nodo.addEventListener("focus", () => alPasar(noticia, nodo));
        nodo.addEventListener("blur", () => alPasar(null));
        enPatio.set(noticia.id, registro);
        capaPeriodicos.appendChild(nodo);
        colocar(registro);
        return registro;
    }

    /** Polvo al caer: tres círculos que se agrandan y se desvanecen. */
    function polvo(x, y) {
        for (let i = 0; i < 3; i++) {
            const c = el("circle", { class: "polvo", cx: x + (i - 1) * 14, cy: y + 12, r: 4 }, capaVuelos);
            c.style.animationDelay = `${i * 40}ms`;
            setTimeout(() => c.remove(), 700);
        }
    }

    /**
     * Lanza un periódico desde la bicicleta hasta su lugar: parábola con
     * giros en el aire, rebote al caer, polvo y sonido.
     */
    function lanzar(registro, desdeX) {
        const { nodo, x, y, rotacion, noticia } = registro;
        nodo.classList.add("en-vuelo");
        capaVuelos.appendChild(nodo);
        brazo.classList.remove("lanza");
        void brazo.getBoundingClientRect();
        brazo.classList.add("lanza");
        sonidos.lanzar();

        const inicio = performance.now();
        const duracion = 720 + Math.abs(x - desdeX) * 0.25;
        const altura = 170 + azar(noticia.id + 11) * 60;
        const vueltas = 540 + Math.round(azar(noticia.id + 13) * 2) * 180;
        const paso = (ahora) => {
            const t = Math.min((ahora - inicio) / duracion, 1);
            const avance = 1 - Math.pow(1 - t, 1.6);
            const px = desdeX + (x - desdeX) * avance;
            const py = ALTURA_LANZAMIENTO + (y - ALTURA_LANZAMIENTO) * t - altura * 4 * t * (1 - t);
            const giro = rotacion + vueltas * (1 - t);
            nodo.setAttribute("transform", `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${giro.toFixed(1)})`);
            if (t < 1) return requestAnimationFrame(paso);
            capaPeriodicos.appendChild(nodo);
            nodo.classList.remove("en-vuelo");
            nodo.classList.add("cae");
            colocar(registro);
            polvo(x, y);
            sonidos.caer(noticia.nivel);
            actualizarBuzon();
        };
        requestAnimationFrame(paso);
    }

    /**
     * Hace pasar al repartidor de izquierda a derecha. Cada periódico se
     * lanza cuando la bicicleta pasa un poco antes de su lugar.
     * @param {Array<object>} registros periódicos ya ubicados (todavía ocultos)
     */
    function pasar(registros) {
        cola.push(...registros);
        cola.sort((a, b) => a.x - b.x);
        if (pasada) return;
        sonidos.timbre();
        repartidor.classList.add("pedalea");
        // Ruido de la cadena y las ruedas, que se oye de izquierda a derecha según avanza.
        const rodar = sonidos.rodar();
        // A veces vuelve a tocar el timbre a mitad de camino (para saludar a los vecinos).
        let timbreExtra = Math.random() < 0.55 ? ANCHO * (0.45 + Math.random() * 0.3) : Infinity;
        const inicio = performance.now();
        const desde = -160;
        const hasta = ANCHO + 160;
        pasada = true;
        const paso = (ahora) => {
            const x = desde + ((ahora - inicio) / 1000) * VELOCIDAD;
            repartidor.setAttribute("transform", `translate(${x.toFixed(1)} 0)`);
            rodar?.mover(x / ANCHO);
            if (x >= timbreExtra) {
                timbreExtra = Infinity;
                sonidos.timbre();
            }
            while (cola.length && cola[0].x - 70 <= x) lanzar(cola.shift(), x + 40);
            if (x < hasta || cola.length) return requestAnimationFrame(paso);
            rodar?.detener();
            repartidor.classList.remove("pedalea");
            repartidor.setAttribute("transform", "translate(-200 0)");
            pasada = null;
        };
        requestAnimationFrame(paso);
    }

    /**
     * Un ave (o una pequeña bandada) cruza el cielo aleteando. La llama
     * ambiente.js junto con su canto. De noche no se ven (CSS).
     * @param {number} [cantidad] 1 a 4 aves
     */
    function volarAve(cantidad = 1 + Math.floor(Math.random() * 3)) {
        if (movimientoReducido.matches) return;
        const capa = svg.querySelector("#aves");
        const haciaDerecha = Math.random() < 0.5;
        const altura = 40 + Math.random() * 110;
        const duracion = 9000 + Math.random() * 6000;
        const aves = Array.from({ length: Math.min(cantidad, 4) }, (_, i) => {
            const ave = el("g", { class: "ave" }, capa);
            const escala = 0.7 + Math.random() * 0.5;
            ave.innerHTML = `<g class="ave__alas" data-estilo="animation-duration:${(0.26 + Math.random() * 0.12).toFixed(2)}s"><path d="M0 0 q6 -7 12 0 q6 -7 12 0"/></g>`;
            return { ave, escala, dx: i * 26 + Math.random() * 10, dy: (i % 2) * 14 - i * 4 };
        });
        const inicio = performance.now();
        const paso = (ahora) => {
            const t = (ahora - inicio) / duracion;
            for (const a of aves) {
                const avance = haciaDerecha ? -80 + t * (ANCHO + 160) - a.dx : ANCHO + 80 - t * (ANCHO + 160) + a.dx;
                const y = altura + a.dy + Math.sin(t * 9 + a.dx) * 8;
                a.ave.setAttribute("transform", `translate(${avance.toFixed(1)} ${y.toFixed(1)}) scale(${a.escala})`);
            }
            if (t < 1) return requestAnimationFrame(paso);
            for (const a of aves) a.ave.remove();
        };
        requestAnimationFrame(paso);
    }

    /** Saca un periódico del patio con una animación corta. */
    function quitar(id) {
        const registro = enPatio.get(id);
        if (!registro) return;
        enPatio.delete(id);
        registro.nodo.classList.add("sale");
        setTimeout(() => registro.nodo.remove(), 450);
        actualizarBuzon();
    }

    return {
        /**
         * Sincroniza el patio con una lista de noticias (ya ordenada por
         * prioridad): quita las que ya no están y agrega las nuevas. Si
         * `animar` es verdadero, las nuevas llegan lanzadas por el repartidor.
         * @param {Array<object>} noticias
         * @param {{ animar?: boolean }} opciones
         * @returns {number} periódicos que se agregaron
         */
        mostrar(noticias, { animar = true } = {}) {
            const ids = new Set(noticias.map((n) => n.id));
            for (const id of [...enPatio.keys()]) if (!ids.has(id)) quitar(id);
            const libres = lugares().filter(
                (l) => ![...enPatio.values()].some((r) => Math.abs(r.x - l.x) < 50 && Math.abs(r.y - l.y) < 30)
            );
            const nuevos = noticias.filter((n) => !enPatio.has(n.id)).slice(0, libres.length);
            const registros = nuevos.map((n, i) => agregar(n, libres[i]));
            if (animar && !movimientoReducido.matches && registros.length) {
                // Fuera del viewBox hasta que el repartidor lo lance.
                for (const r of registros) r.nodo.setAttribute("transform", "translate(-500 -500)");
                pasar(registros);
            }
            actualizarBuzon();
            return registros.length;
        },

        /** Hace pasar al repartidor sin periódicos (para «Llamar al repartidor» con el patio al día). */
        saludar() {
            if (!movimientoReducido.matches) pasar([]);
        },

        quitar,
        volarAve,

        /** true mientras el repartidor está pasando. */
        get pasando() {
            return !!pasada;
        },

        /** Recoge todos: los periódicos vuelan hacia el buzón y desaparecen. */
        recogerTodos() {
            sonidos.toque("recoger");
            let demora = 0;
            for (const [id, registro] of enPatio) {
                registro.nodo.style.setProperty("--demora", `${demora}ms`);
                registro.nodo.classList.add("recogido");
                setTimeout(() => registro.nodo.remove(), 700 + demora);
                enPatio.delete(id);
                demora += 35;
            }
            actualizarBuzon();
        },

        /** Reubica los periódicos si cambió el tamaño (para que no queden fuera de la parte visible). */
        redimensionar() {
            const { xmin, xmax } = zonaVisible();
            const fuera = [...enPatio.values()].filter((r) => r.x < xmin - 20 || r.x > xmax + 20);
            if (!fuera.length) return;
            const libres = lugares().filter(
                (l) =>
                    ![...enPatio.values()].some(
                        (r) => !fuera.includes(r) && Math.abs(r.x - l.x) < 50 && Math.abs(r.y - l.y) < 30
                    )
            );
            fuera.forEach((r, i) => {
                if (!libres[i]) return quitar(r.noticia.id);
                r.x = libres[i].x;
                r.y = libres[i].y;
                colocar(r);
            });
        },

        /** Cantidad de periódicos que caben en la parte visible. */
        get capacidad() {
            return lugares().length;
        },

        get cantidad() {
            return enPatio.size;
        },

        /** El elemento contenedor (para ubicar el globo con el titular). */
        contenedor,
    };
}
