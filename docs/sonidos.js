/* Generado por landing/scripts/construir.mjs desde public/. No editar aquí. */
/**
 * Efectos de sonido generados por código con Web Audio (sin archivos de
 * audio ni samples): el timbre de la bicicleta del repartidor, el silbido
 * del periódico en el aire, el golpe al caer en el patio, el papel al
 * desplegarse y pequeños toques de interfaz que cambian según la acción.
 *
 * Los navegadores solo permiten sonar después de una interacción del
 * usuario: el contexto de audio se crea en el primer clic o tecla. La
 * preferencia (activado o no) se guarda en localStorage.
 */

const CLAVE = "radar-noticias:sonido";
let contexto = null;
let maestro = null;
let activado = leerPreferencia();

/** Preferencia guardada; por defecto, activado. */
function leerPreferencia() {
    try {
        return localStorage.getItem(CLAVE) !== "no";
    } catch {
        return true;
    }
}

/** Crea el contexto de audio (en la primera interacción). */
function asegurarContexto() {
    if (contexto) return contexto;
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return null;
    contexto = new Contexto();
    maestro = contexto.createGain();
    maestro.gain.value = 0.5;
    maestro.connect(contexto.destination);
    return contexto;
}

for (const evento of ["pointerdown", "keydown"]) {
    window.addEventListener(
        evento,
        () => {
            const c = asegurarContexto();
            if (c?.state === "suspended") c.resume();
        },
        { once: true, capture: true }
    );
}

/**
 * Contexto de audio compartido con la música y el ambiente del patio (un solo
 * AudioContext por página). Lo crea si todavía no existe.
 * @returns {AudioContext | null}
 */
export function contextoAudio() {
    return asegurarContexto();
}

/** Búfer de ruido blanco reutilizable (1 s), para sonidos en bucle. */
let ruidoEnBucle = null;
function bufferDeRuido() {
    if (ruidoEnBucle) return ruidoEnBucle;
    ruidoEnBucle = contexto.createBuffer(1, contexto.sampleRate, contexto.sampleRate);
    const datos = ruidoEnBucle.getChannelData(0);
    for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
    return ruidoEnBucle;
}

/** true si se puede sonar ahora. */
function listo() {
    return activado && contexto && contexto.state === "running";
}

/**
 * Tono con envolvente de ataque corto y caída exponencial.
 * @param {{ frecuencia: number, hasta?: number, duracion: number, volumen?: number, tipo?: OscillatorType, retraso?: number }} o
 */
function tono({ frecuencia, hasta, duracion, volumen = 0.3, tipo = "sine", retraso = 0 }) {
    const t = contexto.currentTime + retraso;
    const osc = contexto.createOscillator();
    const env = contexto.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(frecuencia, t);
    if (hasta) osc.frequency.exponentialRampToValueAtTime(hasta, t + duracion);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(volumen, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
    osc.connect(env).connect(maestro);
    osc.start(t);
    osc.stop(t + duracion + 0.05);
}

/**
 * Ruido blanco filtrado (silbidos, papel, golpes).
 * @param {{ duracion: number, filtro?: BiquadFilterType, desde: number, hasta?: number, q?: number, volumen?: number, retraso?: number }} o
 */
function ruido({ duracion, filtro = "bandpass", desde, hasta, q = 1, volumen = 0.25, retraso = 0 }) {
    const t = contexto.currentTime + retraso;
    const muestras = Math.ceil(contexto.sampleRate * duracion);
    const buffer = contexto.createBuffer(1, muestras, contexto.sampleRate);
    const datos = buffer.getChannelData(0);
    for (let i = 0; i < muestras; i++) datos[i] = Math.random() * 2 - 1;
    const fuente = contexto.createBufferSource();
    fuente.buffer = buffer;
    const f = contexto.createBiquadFilter();
    f.type = filtro;
    f.Q.value = q;
    f.frequency.setValueAtTime(desde, t);
    if (hasta) f.frequency.exponentialRampToValueAtTime(hasta, t + duracion);
    const env = contexto.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(volumen, t + duracion * 0.25);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
    fuente.connect(f).connect(env).connect(maestro);
    fuente.start(t);
}

export const sonidos = {
    get activado() {
        return activado;
    },

    /** Activa o desactiva todos los efectos y guarda la preferencia. */
    cambiar(valor) {
        activado = valor;
        try {
            localStorage.setItem(CLAVE, valor ? "si" : "no");
        } catch {
            /* sin almacenamiento: dura esta visita */
        }
        if (valor) asegurarContexto()?.resume();
    },

    /** Timbre de bicicleta: dos campanadas con armónicos inarmónicos, como una campanilla real. */
    timbre() {
        if (!listo()) return;
        for (const retraso of [0, 0.16]) {
            tono({ frecuencia: 2093, duracion: 0.5, volumen: 0.16, retraso });
            tono({ frecuencia: 2093 * 2.76, duracion: 0.25, volumen: 0.05, retraso });
            tono({ frecuencia: 2093 * 1.5, duracion: 0.35, volumen: 0.06, retraso });
        }
    },

    /**
     * Bicicleta en movimiento: el rodar de las llantas sobre el pavimento, el
     * «tic» de la cadena y un crujido de pedal cada media vuelta. Se oye de
     * izquierda a derecha según avanza el repartidor (paneo estéreo) y más
     * fuerte cuando pasa por el centro.
     * @returns {{ mover: (x: number) => void, detener: () => void } | null} x de 0 (izquierda) a 1 (derecha)
     */
    rodar() {
        if (!listo()) return null;
        const t = contexto.currentTime;
        const paneo = contexto.createStereoPanner();
        paneo.pan.value = -1;
        const cercania = contexto.createGain();
        cercania.gain.setValueAtTime(0.0001, t);
        cercania.gain.exponentialRampToValueAtTime(0.5, t + 0.6);
        cercania.connect(paneo).connect(maestro);

        // Llantas: ruido grave en bucle.
        const llantas = contexto.createBufferSource();
        llantas.buffer = bufferDeRuido();
        llantas.loop = true;
        const filtro = contexto.createBiquadFilter();
        filtro.type = "lowpass";
        filtro.frequency.value = 320;
        const volumenLlantas = contexto.createGain();
        volumenLlantas.gain.value = 0.09;
        llantas.connect(filtro).connect(volumenLlantas).connect(cercania);
        llantas.start(t);

        /** Un «tic» corto de ruido agudo (cadena) o un crujido medio (pedal). */
        const golpe = (desde, volumen, duracion) => {
            const ahora = contexto.currentTime;
            const fuente = contexto.createBufferSource();
            fuente.buffer = bufferDeRuido();
            const f = contexto.createBiquadFilter();
            f.type = "bandpass";
            f.frequency.value = desde;
            f.Q.value = 6;
            const env = contexto.createGain();
            env.gain.setValueAtTime(volumen, ahora);
            env.gain.exponentialRampToValueAtTime(0.0001, ahora + duracion);
            fuente.connect(f).connect(env).connect(cercania);
            fuente.start(ahora, Math.random() * 0.8, duracion + 0.02);
        };
        let vuelta = 0;
        const cadena = setInterval(() => {
            golpe(4200 + Math.random() * 1500, 0.05 + Math.random() * 0.03, 0.018);
            if (++vuelta % 6 === 0) golpe(900 + Math.random() * 300, 0.12, 0.07);
        }, 62);

        let terminado = false;
        return {
            mover(x) {
                if (terminado) return;
                const pan = Math.max(-1, Math.min(1, x * 2 - 1));
                paneo.pan.setTargetAtTime(pan, contexto.currentTime, 0.05);
                cercania.gain.setTargetAtTime(0.2 + 0.8 * (1 - Math.abs(pan)), contexto.currentTime, 0.1);
            },
            detener() {
                if (terminado) return;
                terminado = true;
                clearInterval(cadena);
                const fin = contexto.currentTime;
                cercania.gain.cancelScheduledValues(fin);
                cercania.gain.setTargetAtTime(0.0001, fin, 0.2);
                llantas.stop(fin + 1.2);
                setTimeout(() => paneo.disconnect(), 1400);
            },
        };
    },

    /** Silbido del periódico en el aire; varía un poco en cada lanzamiento. */
    lanzar() {
        if (!listo()) return;
        const base = 500 + Math.random() * 300;
        ruido({ duracion: 0.32, desde: base, hasta: base * 3.2, q: 2.5, volumen: 0.12 });
    },

    /**
     * Golpe al caer en el césped: más grave y fuerte cuanto más cercana la
     * noticia (los periódicos de tu ciudad son más gruesos).
     * @param {string} nivel
     */
    caer(nivel = "nacional") {
        if (!listo()) return;
        const peso =
            { ciudad: 1, metropolitana: 0.85, departamento: 0.7, nacional: 0.55, internacional: 0.4 }[nivel] ?? 0.5;
        tono({ frecuencia: 150 - peso * 40, hasta: 55, duracion: 0.16 + peso * 0.08, volumen: 0.25 * peso + 0.08 });
        ruido({ duracion: 0.12, filtro: "lowpass", desde: 900, volumen: 0.08 * peso + 0.03 });
    },

    /** Papel que se desenrolla: ráfagas cortas de ruido agudo. */
    desplegar() {
        if (!listo()) return;
        for (let i = 0; i < 5; i++) {
            ruido({
                duracion: 0.07,
                filtro: "highpass",
                desde: 2500 + Math.random() * 2500,
                volumen: 0.07,
                retraso: i * 0.06 + Math.random() * 0.02,
            });
        }
    },

    /**
     * Toques de interfaz según la acción:
     * pasar (cursor encima), abrir, guardar (sube), quitar (baja), compartir, recoger, aviso.
     * @param {string} accion
     */
    toque(accion) {
        if (!listo()) return;
        switch (accion) {
            case "pasar":
                tono({ frecuencia: 1400 + Math.random() * 200, duracion: 0.035, volumen: 0.03, tipo: "triangle" });
                break;
            case "abrir":
                tono({ frecuencia: 660, duracion: 0.08, volumen: 0.08, tipo: "triangle" });
                break;
            case "guardar":
                tono({ frecuencia: 784, duracion: 0.09, volumen: 0.09, tipo: "triangle" });
                tono({ frecuencia: 1175, duracion: 0.14, volumen: 0.08, tipo: "triangle", retraso: 0.07 });
                break;
            case "quitar":
                tono({ frecuencia: 523, hasta: 330, duracion: 0.16, volumen: 0.08, tipo: "triangle" });
                break;
            case "compartir":
                tono({ frecuencia: 880, hasta: 1320, duracion: 0.12, volumen: 0.07 });
                break;
            case "recoger":
                ruido({ duracion: 0.4, desde: 1800, hasta: 400, q: 1.5, volumen: 0.1 });
                break;
            case "aviso":
                tono({ frecuencia: 988, duracion: 0.12, volumen: 0.08 });
                tono({ frecuencia: 1319, duracion: 0.2, volumen: 0.08, retraso: 0.1 });
                break;
            default:
                tono({ frecuencia: 900, duracion: 0.05, volumen: 0.05, tipo: "triangle" });
        }
    },
};
