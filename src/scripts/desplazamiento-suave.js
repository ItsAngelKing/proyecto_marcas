const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");
let animacionDesplazamiento = 0;

function detenerDesplazamiento() {
    if (animacionDesplazamiento) {
        cancelAnimationFrame(animacionDesplazamiento);
        animacionDesplazamiento = 0;
    }
}

function desplazarSuavemente(destino) {
    detenerDesplazamiento();

    const inicio = window.scrollY;
    const distancia = destino - inicio;
    const duracion = Math.min(1000, Math.max(550, Math.abs(distancia) * 0.45));
    const tiempoInicio = performance.now();

    function animar(tiempoActual) {
        const progreso = Math.min((tiempoActual - tiempoInicio) / duracion, 1);
        const suavizado = progreso < 0.5
            ? 4 * progreso ** 3
            : 1 - ((-2 * progreso + 2) ** 3) / 2;

        window.scrollTo(0, inicio + distancia * suavizado);

        if (progreso < 1) {
            animacionDesplazamiento = requestAnimationFrame(animar);
        } else {
            animacionDesplazamiento = 0;
        }
    }

    animacionDesplazamiento = requestAnimationFrame(animar);
}

document.addEventListener("click", (evento) => {
    if (evento.defaultPrevented || evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey || movimientoReducido.matches) {
        return;
    }

    const enlace = evento.target.closest('a[href^="#"]');
    if (!enlace || enlace.target === "_blank") {
        return;
    }

    const identificador = decodeURIComponent(enlace.hash.slice(1));
    const destino = document.getElementById(identificador);
    if (!destino) {
        return;
    }

    evento.preventDefault();

    if (window.location.hash !== enlace.hash) {
        window.history.pushState(null, "", enlace.hash);
    }

    desplazarSuavemente(destino.getBoundingClientRect().top + window.scrollY);
});

window.addEventListener("wheel", detenerDesplazamiento, { passive: true });
window.addEventListener("touchstart", detenerDesplazamiento, { passive: true });
window.addEventListener("keydown", (evento) => {
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(evento.key)) {
        detenerDesplazamiento();
    }
});
