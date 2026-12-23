/**
 * Interacción de la landing. Sin JavaScript la página se lee completa y las descargas funcionan; esto agrega:
 * 1. La fecha de hoy, el tema (según la hora o elegido) y el interruptor de sonidos.
 * 2. El patio: la misma escena del radar (patio.js), donde cada periódico cuenta una función.
 * 3. El botón de descarga del equipo desde el que se visita, primero.
 */
import { crearPatio } from "./patio.js";
import { sonidos } from "./sonidos.js";

const $ = (selector) => document.querySelector(selector);

/** Lo que cuenta cada periódico del patio (el nivel decide el color de la cinta y el grosor). */
const PERIODICOS = [
    {
        nivel: "ciudad",
        volanta: "Tu ciudad",
        titulo: "El barrio sale en primera plana",
        texto: "La cinta roja marca lo de Santa Cruz de la Sierra. El radar reconoce barrios, avenidas y mercados, y pone la zona junto al titular.",
    },
    {
        nivel: "metropolitana",
        volanta: "Área metropolitana",
        titulo: "Compartir en dos toques",
        texto: "Por WhatsApp, Facebook, Telegram, X o correo. Siempre viaja el enlace original del medio.",
    },
    {
        nivel: "departamento",
        volanta: "Departamento",
        titulo: "Guarda lo que quieras leer después",
        texto: "Lo guardado no se borra con el tiempo. También puedes ocultar una historia y no volver a verla en ningún medio.",
    },
    {
        nivel: "nacional",
        volanta: "Bolivia",
        titulo: "Apaga los medios que no lees",
        texto: "En Fuentes ves cuándo se revisó cada medio, cuántas noticias trajo y si algo falló. Cada uno tiene su interruptor.",
    },
    {
        nivel: "ciudad",
        alerta: true,
        volanta: "Alerta",
        titulo: "Bloqueos, cortes y temporales",
        texto: "Las noticias que pueden cambiarte el día llevan esta marca. Con los avisos activados, también llegan como notificación.",
    },
    {
        nivel: "departamento",
        volanta: "Radio del patio",
        titulo: "Nueve pistas de lofi, compuestas por código",
        texto: "Tres para el día, tres para el atardecer y tres para la noche, con aves o grillos de fondo. También puedes poner tus propios MP3.",
    },
    {
        nivel: "internacional",
        volanta: "Mundo",
        titulo: "Esta página cambia con la hora",
        texto: "Igual que la app: clara de día, naranja al atardecer y oscura de noche. Arriba puedes elegir el tema que prefieras.",
    },
    {
        nivel: "metropolitana",
        volanta: "Recoger",
        titulo: "Recoger no es borrar",
        texto: "Los periódicos recogidos siguen en La edición, y si te arrepientes puedes devolverlos al patio.",
    },
].map((p, i) => ({ ...p, id: i + 11, fuenteNombre: "Radar de Noticias" }));

/* ───── 1. Fecha, tema y sonido ───── */

const hoy = new Intl.DateTimeFormat("es-BO", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const fecha = hoy.format(new Date());
$("#fecha").textContent = fecha[0].toUpperCase() + fecha.slice(1);

const TEMAS = { auto: "según la hora", claro: "claro", atardecer: "atardecer", oscuro: "noche" };

/** Escribe el tema elegido en el botón y pinta la barra del navegador. */
function mostrarTema() {
    $("#boton-tema").textContent = `Tema: ${TEMAS[window.temaRadar.preferencia()]}`;
    const papel = getComputedStyle(document.documentElement).getPropertyValue("--papel").trim();
    $('meta[name="theme-color"]').content = papel;
}

$("#boton-tema").hidden = false;
$("#boton-tema").addEventListener("click", () => {
    const orden = Object.keys(TEMAS);
    window.temaRadar.cambiar(orden[(orden.indexOf(window.temaRadar.preferencia()) + 1) % orden.length]);
    sonidos.toque("abrir");
    mostrarTema();
});
document.addEventListener("radar:momento", mostrarTema);
mostrarTema();

/** Escribe el estado de los sonidos en el botón. */
const mostrarSonido = () => ($("#boton-sonido").textContent = `Sonido: ${sonidos.activado ? "sí" : "no"}`);
$("#boton-sonido").hidden = false;
$("#boton-sonido").addEventListener("click", () => {
    sonidos.cambiar(!sonidos.activado);
    mostrarSonido();
});
mostrarSonido();

/* ───── 2. El patio ───── */

const svg = $("#patio-escena");
const hoja = $("#hoja");
let abierto = null;

/** Despliega un periódico. Al cerrarlo queda recogido, como en la app. */
function abrir(periodico) {
    abierto = periodico;
    $("#patio-ayuda").hidden = true;
    hoja.className = `hoja nivel--${periodico.nivel}`;
    $("#hoja-volanta").textContent = periodico.volanta;
    $("#hoja-titulo").textContent = periodico.titulo;
    $("#hoja-texto").textContent = periodico.texto;
    sonidos.desplegar();
    hoja.showModal();
}

const patio = crearPatio({ svg, contenedor: $("#escena"), alAbrir: abrir });
// construir.mjs pasa los estilos en línea a data-estilo; así la página admite una CSP sin 'unsafe-inline'.
for (const nodo of svg.querySelectorAll("[data-estilo]")) nodo.style.cssText = nodo.dataset.estilo;

// vida.js suelta aves al tocar el cielo.
window.patioRadar = patio;

let enCesped = [];

/** Reparte los periódicos que caben. */
function repartir() {
    enCesped = PERIODICOS.slice(0, patio.capacidad);
    patio.mostrar(enCesped);
    $("#patio-ayuda").hidden = false;
}

hoja.addEventListener("close", () => {
    if (abierto) patio.quitar(abierto.id);
    enCesped = enCesped.filter((p) => p !== abierto);
    abierto = null;
});
// Tocar fuera de la hoja también la cierra.
hoja.addEventListener("click", (evento) => evento.target === hoja && hoja.close());

$("#boton-repartidor").hidden = false;
$("#boton-repartidor").addEventListener("click", () => {
    if (patio.pasando) return;
    if (enCesped.length < Math.min(PERIODICOS.length, patio.capacidad)) repartir();
    else patio.saludar();
});

// El repartidor llega cuando el patio se ve, no antes.
const observador = new IntersectionObserver(
    (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        observador.disconnect();
        repartir();
    },
    { threshold: 0.25 }
);
observador.observe(svg);
window.addEventListener("resize", () => patio.redimensionar());
setInterval(() => document.visibilityState === "visible" && Math.random() < 0.4 && patio.volarAve(), 12000);

/* ───── 3. Descarga según el equipo ───── */

const equipo = /android/i.test(navigator.userAgent) ? "android" : "windows";
$(`.portada__botones [data-para="${equipo}"]`).classList.add("principal");
