/* Generado por landing/scripts/construir.mjs desde public/. No editar aquí. */
/**
 * Tema y momento del día. Se carga en <head> como script clásico (no módulo)
 * para fijar el tema antes de pintar la página y evitar un parpadeo.
 *
 * Momento del día (hora del dispositivo):
 * - «dia»: de 06:00 a 17:29;
 * - «atardecer»: de 17:30 a 19:29 (en Santa Cruz el sol se pone entre las 18:15 y las 19:00);
 * - «noche»: de 19:30 a 05:59.
 *
 * Preferencia del usuario (localStorage): «auto» (por defecto) sigue al
 * momento del día (día → claro, atardecer → atardecer, noche → oscuro);
 * «claro», «atardecer» y «oscuro» lo fijan. El tema efectivo queda en
 * <html data-tema="claro|atardecer|oscuro"> y el momento en data-momento.
 *
 * Cada 30 s se revisa la hora; si cambia el momento o el tema se emite el
 * evento «radar:momento» en document (lo usan la música y el patio).
 * app.js cambia la preferencia con window.temaRadar.cambiar().
 */
(function () {
    var CLAVE = "radar-noticias:tema";
    var PREFERENCIAS = ["auto", "claro", "atardecer", "oscuro"];
    var TEMA_DEL_MOMENTO = { dia: "claro", atardecer: "atardecer", noche: "oscuro" };
    var ultimo = "";

    /** Momento del día según la hora: «dia», «atardecer» o «noche». */
    function momento(fecha) {
        var d = fecha || new Date();
        var minutos = d.getHours() * 60 + d.getMinutes();
        if (minutos >= 6 * 60 && minutos < 17 * 60 + 30) return "dia";
        if (minutos >= 17 * 60 + 30 && minutos < 19 * 60 + 30) return "atardecer";
        return "noche";
    }

    /** Preferencia guardada: «auto», «claro», «atardecer» u «oscuro». */
    function preferencia() {
        try {
            var valor = localStorage.getItem(CLAVE);
            return PREFERENCIAS.indexOf(valor) >= 0 ? valor : "auto";
        } catch (error) {
            return "auto";
        }
    }

    /** Aplica el tema efectivo y avisa si algo cambió. */
    function aplicar() {
        var m = momento();
        var p = preferencia();
        var efectivo = p === "auto" ? TEMA_DEL_MOMENTO[m] : p;
        var raiz = document.documentElement;
        raiz.setAttribute("data-tema", efectivo);
        raiz.setAttribute("data-momento", m);
        var estado = m + "|" + efectivo;
        if (estado !== ultimo) {
            ultimo = estado;
            document.dispatchEvent(new CustomEvent("radar:momento", { detail: { momento: m, tema: efectivo } }));
        }
    }

    aplicar();
    setInterval(aplicar, 30000);

    window.temaRadar = {
        preferencia: preferencia,
        momento: momento,
        /** Tema efectivo ahora: «claro», «atardecer» u «oscuro». */
        efectivo: function () {
            return document.documentElement.getAttribute("data-tema");
        },
        /** Guarda una preferencia nueva y la aplica. */
        cambiar: function (valor) {
            try {
                localStorage.setItem(CLAVE, valor);
            } catch (error) {
                /* sin almacenamiento: el cambio dura solo esta visita */
            }
            aplicar();
        },
    };
})();
