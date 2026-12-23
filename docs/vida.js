/**
 * Movimiento del diario. Todo es adorno: sin este archivo, o con «reducir movimiento», la página se lee igual.
 *
 * La idea: el diario se imprime y se reparte mientras se lee. El titular se compone con tipos móviles, el
 * canillita del patio trae cada sección enrollada, la rotativa imprime la lista de medios y, donde se hace
 * clic, cae una mancha de tinta.
 *
 * Se carga después de `landing.js`, que dibuja el patio: de ahí se copia el canillita. La política de contenido
 * prohíbe estilos en línea en el HTML, así que todos los estilos se aplican por propiedades.
 */
const $ = (selector, dentro = document) => dentro.querySelector(selector);
const todos = (selector, dentro = document) => [...dentro.querySelectorAll(selector)];
const entre = (n, min, max) => Math.max(min, Math.min(max, n));
const azar = (desde, hasta) => desde + Math.random() * (hasta - desde);
const NS = "http://www.w3.org/2000/svg";

/** Crea un elemento SVG con atributos dentro de un padre. */
function trazo(padre, nombre, atributos = {}, texto = "") {
    const nodo = document.createElementNS(NS, nombre);
    for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, valor);
    if (texto) nodo.textContent = texto;
    padre.append(nodo);
    return nodo;
}

/** Llama a `accion` una sola vez, cuando el elemento entra en la ventana. */
function alVer(elemento, accion, margen = "-10%") {
    const vigia = new IntersectionObserver(
        ([entrada]) => {
            if (!entrada.isIntersecting) return;
            vigia.disconnect();
            accion(elemento);
        },
        { rootMargin: `0px 0px ${margen} 0px` }
    );
    vigia.observe(elemento);
}

/** Avisa si un elemento se está viendo, para no animar lo que nadie mira. */
function seVe(elemento) {
    const estado = { visible: false };
    new IntersectionObserver(([entrada]) => (estado.visible = entrada.isIntersecting)).observe(elemento);
    return estado;
}

/* ───── 1. Titular con tipos móviles ───── */

/** Parte el titular en letras. El texto completo queda en `aria-label` para los lectores de pantalla. */
function componerTitular() {
    const titular = $(".portada h1");
    const texto = titular.textContent.trim();
    titular.setAttribute("aria-label", texto);
    let turno = 0;
    titular.replaceChildren(
        ...texto.split(" ").flatMap((palabra, i) => {
            const grupo = document.createElement("span");
            grupo.className = "palabra";
            grupo.setAttribute("aria-hidden", "true");
            for (const letra of palabra) {
                const tipo = document.createElement("span");
                tipo.className = "tipo";
                tipo.textContent = letra;
                tipo.style.setProperty("--n", turno++);
                tipo.style.setProperty("--giro", `${azar(-28, 28)}deg`);
                tipo.addEventListener("pointerenter", () => saltar(tipo));
                grupo.append(tipo);
            }
            return i ? [" ", grupo] : [grupo];
        })
    );
}

/** Una letra salta de la caja y vuelve a su lugar. */
function saltar(tipo) {
    tipo.animate(
        [
            { transform: "none" },
            {
                transform: `translateY(-0.24em) rotate(${azar(-16, 16)}deg)`,
                color: "var(--nivel-ciudad)",
                offset: 0.35,
            },
            { transform: "none" },
        ],
        { duration: 520, easing: "cubic-bezier(0.3, 1.4, 0.5, 1)" }
    );
}

/* ───── 2. El canillita reparte las secciones ───── */

const principal = $("#contenido");

/** Copia del canillita del patio en su propio dibujo. */
function copiarCanillita() {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "-66 184 140 172");
    svg.setAttribute("class", "canillita");
    const original = $("#repartidor");
    const copia = original.cloneNode(true);
    for (const nodo of [copia, ...todos("*", copia)]) {
        nodo.removeAttribute("id");
        nodo.removeAttribute("transform");
        if (nodo.dataset.estilo) nodo.style.cssText = nodo.dataset.estilo;
    }
    copia.classList.add("pedalea");
    svg.append(copia);
    return svg;
}

/** Periódico enrollado, para lanzarlo. */
function enrollar(nivel) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "-42 -16 84 32");
    svg.setAttribute("class", `rollo nivel-${nivel}`);
    const g = trazo(svg, "g", { class: "periodico-rollo" });
    trazo(g, "rect", { class: "papel", x: -34, y: -11, width: 68, height: 22, rx: 11 });
    trazo(g, "path", { class: "renglones", d: "M-24 -4 H18 M-26 1 H22 M-22 6 H14" });
    trazo(g, "ellipse", { class: "papel-borde", cx: 31, cy: 0, rx: 6, ry: 11 });
    trazo(g, "rect", { class: "cinta", x: -6, y: -12, width: 11, height: 24, rx: 2 });
    return svg;
}

const NIVELES = ["ciudad", "metropolitana", "departamento", "nacional", "internacional"];
let reparto = 0;

/**
 * El canillita cruza una franja y, a un tercio del camino, lanza un periódico.
 * @param {HTMLElement} franja Contenedor de lado a lado.
 * @param {() => void} alCaer Qué pasa cuando el periódico toca el piso.
 */
function pasar(franja, alCaer) {
    const ancho = franja.clientWidth;
    const canillita = copiarCanillita();
    franja.append(canillita);
    const duracion = 900 + ancho * 0.85;
    const cruce = canillita.animate(
        [{ transform: "translateX(-110px)" }, { transform: `translateX(${ancho + 20}px)` }],
        {
            duration: duracion,
            fill: "both",
        }
    );
    cruce.finished.then(() => franja.remove());

    setTimeout(() => {
        canillita.querySelector(".brazo").classList.add("lanza");
        const rollo = enrollar(NIVELES[reparto++ % NIVELES.length]);
        franja.append(rollo);
        const desde = ancho * 0.27;
        const hasta = desde + Math.min(170, ancho * 0.2);
        const pasos = Array.from({ length: 13 }, (_, i) => {
            const t = i / 12;
            const y = 18 + 62 * t - 88 * 4 * t * (1 - t) * 0.6;
            return {
                transform: `translate(${desde + (hasta - desde) * t}px, ${y}px) rotate(${t * 720}deg)`,
                opacity: i === 12 ? 0 : 1,
            };
        });
        rollo.animate(pasos, { duration: 480, fill: "both" }).finished.then(() => {
            rollo.remove();
            alCaer();
        });
    }, duracion * 0.24);
}

/** Las secciones empiezan dobladas; cada una se despliega cuando cae su periódico. */
function repartirSecciones() {
    for (const seccion of todos(".bloque:not(#patio)")) {
        seccion.classList.add("doblada");
        alVer(seccion, () => {
            const franja = document.createElement("div");
            franja.className = "franja";
            franja.setAttribute("aria-hidden", "true");
            franja.style.top = `${seccion.offsetTop}px`;
            principal.append(franja);
            pasar(franja, () => {
                seccion.classList.replace("doblada", "desplegada");
                seccion.dispatchEvent(new Event("desplegada"));
            });
        });
    }
}

/** Hace algo cuando la sección de un elemento ya se desplegó y el elemento se ve. */
const alDesplegar = (elemento, accion) =>
    elemento.closest(".bloque").addEventListener("desplegada", () => alVer(elemento, accion), { once: true });

/* ───── 3. El patio reacciona ───── */

const TEMAS = ["claro", "atardecer", "oscuro"];

/** El sol y la luna se tocan para pasar la hora; el fondo se mueve con el cursor y el cielo suelta aves. */
function animarPatio() {
    const escena = $("#patio-escena");
    const astro = $(".escena__astro", escena);

    astro.addEventListener("click", async (evento) => {
        evento.stopPropagation();
        if (astro.getAnimations().length) return;
        const fuera = { transform: "translate(60px, 190px)" };
        await astro.animate([{ transform: "none" }, fuera], { duration: 650, easing: "ease-in", fill: "forwards" })
            .finished;
        const { efectivo, cambiar } = window.temaRadar;
        cambiar(TEMAS[(TEMAS.indexOf(efectivo()) + 1) % TEMAS.length]);
        astro.getAnimations().forEach((a) => a.cancel());
        astro.animate([{ transform: "translate(-160px, 190px)" }, { transform: "none" }], {
            duration: 1100,
            easing: "cubic-bezier(0.2, 1.2, 0.4, 1)",
        });
    });

    // Tocar el cielo suelta aves; tocar el pasto levanta unas briznas.
    escena.addEventListener("click", (evento) => {
        if (evento.target.closest(".periodico-rollo")) return;
        const punto = new DOMPoint(evento.clientX, evento.clientY).matrixTransform(escena.getScreenCTM().inverse());
        if (punto.y < 270) return window.patioRadar.volarAve(4);
        if (punto.y < 430) return;
        for (let i = 0; i < 12; i++) {
            const brizna = trazo(escena, "path", { class: "brizna", d: `M${punto.x} ${punto.y} l3 -13` });
            const [x, y] = [azar(-60, 60), azar(-80, -25)];
            brizna
                .animate(
                    [
                        { transform: "none", opacity: 1 },
                        { transform: `translate(${x}px, ${y}px)`, opacity: 1, offset: 0.45 },
                        { transform: `translate(${x * 1.4}px, 14px)`, opacity: 0 },
                    ],
                    { duration: azar(600, 1000), easing: "ease-out" }
                )
                .finished.then(() => brizna.remove());
        }
    });

    // Cada plano se corre distinto: lo lejano, menos.
    const planos = [
        [".escena__nubes", 26],
        [".escena__silueta", 9],
        [".escena__casas", 4],
        [".escena__toborochi", 2],
        [".escena__cerca", -7],
    ].map(([selector, fuerza]) => [$(selector, escena), fuerza]);
    escena.addEventListener("pointermove", (evento) => {
        const x = (evento.clientX / innerWidth - 0.5) * 2;
        for (const [plano, fuerza] of planos) plano.style.transform = `translateX(${(-x * fuerza).toFixed(1)}px)`;
    });
}

/* ───── 4. Primero lo cercano: la lista llega desordenada y se acomoda ───── */

/** Muestra cada fila en el lugar de otra y la lleva al suyo. */
function ordenar(filas, desorden) {
    const lugares = filas.map((fila) => fila.offsetTop);
    filas.forEach((fila, i) => {
        const salto = lugares[desorden[i]] - lugares[i];
        fila.animate(
            [
                { transform: `translateY(${salto}px) rotate(${azar(-1.6, 1.6)}deg)` },
                { transform: `translateY(${salto}px) rotate(0)`, offset: 0.35 },
                { transform: "none" },
            ],
            { duration: 1500, delay: i * 70, fill: "backwards", easing: "cubic-bezier(0.6, 0, 0.2, 1)" }
        );
    });
}

/** Teléfono de muestra: «Buscar ahora» trae las notas revueltas y las ordena por cercanía. */
function animarTelefono() {
    const telefono = $(".telefono");
    const pantalla = $(".telefono__pantalla");
    const notas = todos(".nota", pantalla);
    const buscar = () => {
        pantalla.classList.remove("buscando");
        void pantalla.offsetWidth;
        pantalla.classList.add("buscando");
        ordenar(notas, [3, 2, 0, 1]);
    };
    pantalla.addEventListener("click", buscar);
    alDesplegar(telefono, buscar);

    telefono.addEventListener("pointermove", (evento) => {
        const caja = telefono.getBoundingClientRect();
        const [x, y] = [
            (evento.clientX - caja.left) / caja.width - 0.5,
            (evento.clientY - caja.top) / caja.height - 0.5,
        ];
        pantalla.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
    });
    telefono.addEventListener("pointerleave", () => (pantalla.style.transform = ""));
}

/* ───── 5. Rutas: un micro viaja de Montero a Santa Cruz y espera en el bloqueo ───── */

const CAMINO = "M70 44 C 210 40 330 66 316 134 S 92 190 104 268 S 330 318 322 398 S 250 470 210 474";

/** Dibuja la ruta al lado del texto y la pone en marcha. */
function trazarRuta() {
    const seccion = $("#rutas");
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 420 520");
    svg.setAttribute("class", "ruta");
    svg.setAttribute("aria-hidden", "true");
    seccion.append(svg);
    seccion.classList.add("con-ruta");

    // 1. Paisaje: río, matas y la ruta con su línea central.
    trazo(svg, "path", { class: "ruta__rio", d: "M-10 196 C 90 176 180 250 260 232 S 400 200 440 226" });
    for (const [x, y] of [
        [196, 104],
        [228, 96],
        [40, 132],
        [366, 60],
        [214, 306],
        [186, 320],
        [50, 352],
        [374, 316],
        [96, 432],
        [128, 446],
        [372, 470],
        [30, 236],
    ]) {
        trazo(svg, "path", { class: "ruta__tronco", d: `M${x} ${y} v13` });
        trazo(svg, "circle", { class: "ruta__copa", cx: x, cy: y - 7, r: 12 });
    }
    trazo(svg, "path", { class: "ruta__borde", d: CAMINO });
    trazo(svg, "path", { class: "ruta__asfalto", d: CAMINO });
    trazo(svg, "path", { class: "ruta__linea", d: CAMINO });
    const camino = $(".ruta__asfalto", svg);
    const largo = camino.getTotalLength();

    // 2. Las dos ciudades del ejemplo del texto.
    for (const [x, y, nombre, ancla] of [
        [70, 44, "Montero", "start"],
        [210, 474, "Santa Cruz de la Sierra", "middle"],
    ]) {
        trazo(svg, "circle", { class: "ruta__parada", cx: x, cy: y, r: 11 });
        trazo(
            svg,
            "text",
            { x: ancla === "start" ? x - 26 : x, y: ancla === "start" ? y - 20 : y + 36, "text-anchor": ancla },
            nombre
        );
    }

    // 3. El bloqueo: piedras y un cartel. Se levanta al tocarlo, o solo después de un rato.
    const LUGAR = 0.53;
    const punto = camino.getPointAtLength(largo * LUGAR);
    const bloqueo = trazo(svg, "g", { class: "ruta__bloqueo", transform: `translate(${punto.x} ${punto.y})` });
    trazo(bloqueo, "circle", { class: "ruta__aviso", r: 30 });
    const piedras = [
        [-13, 6, 9],
        [3, 9, 11],
        [15, 3, 8],
        [-4, -4, 8],
        [9, -8, 6],
    ].map(([cx, cy, r]) => trazo(bloqueo, "circle", { class: "ruta__piedra", cx, cy, r }));
    const cartel = trazo(bloqueo, "g", { class: "ruta__cartel" });
    trazo(cartel, "path", { d: "M0 -14 v-16" });
    trazo(cartel, "path", { class: "ruta__rombo", d: "M0 -62 l17 17 l-17 17 l-17 -17 Z" });
    trazo(cartel, "text", { y: -39, "text-anchor": "middle" }, "!");

    // 4. El micro, visto de costado.
    const micro = trazo(svg, "g", { class: "ruta__micro" });
    const caja = trazo(micro, "g");
    trazo(caja, "rect", { class: "micro__caja", x: -24, y: -31, width: 48, height: 25, rx: 5 });
    trazo(caja, "rect", { class: "micro__franja", x: -24, y: -15, width: 48, height: 4 });
    for (const x of [-19, -6, 7])
        trazo(caja, "rect", { class: "micro__ventana", x, y: -27, width: 10, height: 9, rx: 1.5 });
    trazo(caja, "path", { class: "micro__bultos", d: "M-18 -31 v-5 h13 v5 M0 -31 v-7 h10 v7" });
    for (const x of [-14, 14]) trazo(micro, "circle", { class: "micro__rueda", cx: x, cy: -5, r: 5.5 });

    const viaje = { avance: 0, cerrado: true, espera: 0 };

    /** Levanta el bloqueo: las piedras salen rodando y el cartel cae. */
    function levantar() {
        if (!viaje.cerrado) return;
        viaje.cerrado = false;
        viaje.espera = 0;
        bloqueo.classList.add("levantado");
        for (const piedra of piedras) {
            piedra.animate(
                [
                    { transform: "none", opacity: 1 },
                    { transform: `translate(${azar(-90, 90)}px, ${azar(-60, 50)}px)`, opacity: 0 },
                ],
                { duration: 700, easing: "ease-out", fill: "forwards" }
            );
        }
    }

    /** Vuelve a empezar el viaje, con el bloqueo puesto. */
    function reiniciar() {
        Object.assign(viaje, { avance: 0, cerrado: true, espera: 0 });
        bloqueo.classList.remove("levantado");
        for (const piedra of piedras) piedra.getAnimations().forEach((a) => a.cancel());
    }
    bloqueo.addEventListener("click", levantar);

    const vista = seVe(svg);
    let anterior = performance.now();
    function cuadro(ahora) {
        requestAnimationFrame(cuadro);
        const delta = Math.min(0.05, (ahora - anterior) / 1000);
        anterior = ahora;
        if (!vista.visible) return;

        const frenado = viaje.cerrado && viaje.avance >= LUGAR - 0.07;
        if (frenado || viaje.avance >= 1) {
            viaje.espera += delta;
            if (frenado && viaje.espera > 5) levantar();
            if (viaje.avance >= 1 && viaje.espera > 3) reiniciar();
        } else {
            viaje.avance = Math.min(1, viaje.avance + delta * 0.13);
        }
        svg.classList.toggle("frenado", frenado);

        const aqui = camino.getPointAtLength(largo * viaje.avance);
        const luego = camino.getPointAtLength(largo * Math.min(1, viaje.avance + 0.01));
        const lado = luego.x < aqui.x - 0.05 ? -1 : 1;
        const brinco = frenado ? 0 : Math.sin(ahora / 55) * 0.9;
        micro.setAttribute(
            "transform",
            `translate(${aqui.x.toFixed(1)} ${(aqui.y + 3).toFixed(1)}) scale(${lado * 1.25} 1.25)`
        );
        caja.setAttribute("transform", `translate(0 ${brinco.toFixed(2)})`);
    }
    requestAnimationFrame(cuadro);
}

/* ───── 6. La rotativa imprime los medios y un resaltador los recorre ───── */

/** Separa la lista en nombres, la imprime de arriba abajo y la hace reaccionar al cursor. */
function imprimirMedios() {
    const lista = $(".medios__lista");
    lista.replaceChildren(
        ...lista.textContent.split(" · ").flatMap((nombre, i) => {
            const medio = document.createElement("span");
            medio.className = "medio";
            medio.textContent = nombre;
            medio.style.setProperty("--tinta-medio", `var(--nivel-${NIVELES[i % 4]})`);
            return i ? [" · ", medio] : [medio];
        })
    );
    const medios = todos(".medio", lista);
    const marco = document.createElement("div");
    marco.className = "rotativa";
    lista.replaceWith(marco);
    const rodillo = document.createElement("i");
    rodillo.className = "rodillo";
    marco.append(lista, rodillo);

    alDesplegar(marco, () => {
        const opciones = { duration: 2600, easing: "cubic-bezier(0.4, 0, 0.5, 1)", fill: "both" };
        lista
            .animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }], opciones)
            .finished.then((a) => {
                a.cancel();
                marco.classList.add("impresa");
            });
        rodillo.animate([{ top: "0%" }, { top: "100%" }], opciones);
        marco.classList.add("imprimiendo");
    });

    // Lupa de imprenta: los nombres crecen y toman color cerca del cursor.
    let espera = 0;
    marco.addEventListener("pointermove", ({ clientX, clientY }) => {
        cancelAnimationFrame(espera);
        espera = requestAnimationFrame(() => {
            for (const medio of medios) {
                const caja = medio.getBoundingClientRect();
                const dx = Math.max(caja.left - clientX, 0, clientX - caja.right);
                const dy = clientY - (caja.top + caja.height / 2);
                const cerca = entre(1 - Math.hypot(dx, dy * 1.3) / 120, 0, 1);
                medio.style.scale = cerca ? (1 + cerca * 0.18).toFixed(3) : "";
                medio.classList.toggle("cerca", cerca > 0.55);
            }
        });
    });
    marco.addEventListener("pointerleave", () => {
        cancelAnimationFrame(espera);
        for (const medio of medios) {
            medio.style.scale = "";
            medio.classList.remove("cerca");
        }
    });

    // El radar los va leyendo: un resaltador pasa de uno en uno, en orden al azar.
    const vista = seVe(marco);
    setInterval(() => {
        if (!vista.visible || document.hidden || !marco.classList.contains("impresa")) return;
        const medio = medios[Math.floor(Math.random() * medios.length)];
        medio.classList.add("leido");
        setTimeout(() => medio.classList.remove("leido"), 1900);
    }, 260);
}

/* ───── 7. Clasificados: la tijera los recorta, y al descargar pasa el canillita ───── */

function recortarAvisos() {
    for (const aviso of todos(".aviso")) {
        const tijera = document.createElementNS(NS, "svg");
        tijera.setAttribute("viewBox", "-16 -14 34 28");
        tijera.setAttribute("class", "tijera");
        tijera.setAttribute("aria-hidden", "true");
        for (const lado of [1, -1]) {
            const hoja = trazo(tijera, "g", { class: `tijera__hoja tijera__hoja--${lado > 0 ? "a" : "b"}` });
            trazo(hoja, "path", { d: `M0 0 L17 ${-2 * lado} L0 ${2.5 * lado} Z` });
            trazo(hoja, "circle", { cx: -9, cy: 5 * lado, r: 4.5 });
            trazo(hoja, "path", { class: "tijera__brazo", d: `M-5.5 ${3 * lado} L2 0` });
        }
        aviso.append(tijera);
    }
    for (const enlace of todos(".descarga")) {
        enlace.addEventListener("click", () => {
            const franja = document.createElement("div");
            franja.className = "franja franja--ventana";
            franja.setAttribute("aria-hidden", "true");
            document.body.append(franja);
            pasar(franja, () => {});
        });
    }
}

/* ───── 8. Manchas de tinta ───── */

/** Salpica tinta donde se hizo clic en el papel. */
function salpicar(evento) {
    if (evento.target.closest("a, button, summary, dialog, .patio, .ruta, .telefono") || !evento.clientX) return;
    if (String(getSelection())) return;
    const mancha = document.createElementNS(NS, "svg");
    mancha.setAttribute("viewBox", "-60 -60 120 120");
    mancha.setAttribute("class", `mancha nivel-${NIVELES[Math.floor(Math.random() * 4)]}`);
    mancha.setAttribute("aria-hidden", "true");
    const borde = Array.from({ length: 14 }, (_, i) => {
        const [a, r] = [(i / 14) * Math.PI * 2, azar(13, 24)];
        return [Math.cos(a) * r, Math.sin(a) * r];
    });
    const medio = ([a, b], [c, d]) => `${((a + c) / 2).toFixed(1)} ${((b + d) / 2).toFixed(1)}`;
    const curvas = borde.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${medio(p, borde[(i + 1) % 14])}`);
    trazo(mancha, "path", { d: `M${medio(borde[13], borde[0])}${curvas.join("")}Z` });
    for (let i = 0; i < 9; i++) {
        const [a, r] = [azar(0, Math.PI * 2), azar(26, 55)];
        trazo(mancha, "circle", { cx: Math.cos(a) * r, cy: Math.sin(a) * r, r: azar(1, 4.5) });
    }
    Object.assign(mancha.style, { left: `${evento.pageX}px`, top: `${evento.pageY}px`, rotate: `${azar(0, 360)}deg` });
    mancha.addEventListener("animationend", () => mancha.remove());
    document.body.append(mancha);
}

/* ───── Arranque ───── */

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("viva");
    componerTitular();
    repartirSecciones();
    animarPatio();
    const niveles = $(".niveles");
    alDesplegar(niveles, () => ordenar(todos(".nivel", niveles), [3, 4, 1, 2, 0]));
    animarTelefono();
    trazarRuta();
    imprimirMedios();
    recortarAvisos();
    document.addEventListener("click", salpicar);
}
