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
    const recorridoTotal = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const posicionDestino = Math.min(Math.max(destino, 0), recorridoTotal);
    const distancia = posicionDestino - inicio;
    const duracion = Math.max(350, Math.abs(distancia) / recorridoTotal * 5000);
    const maximoPorCuadro = 16;
    const tiempoInicio = performance.now();
    let posicionActual = inicio;

    function animar(tiempoActual) {
        const progreso = Math.min((tiempoActual - tiempoInicio) / duracion, 1);
        const progresoSuave = progreso ** 3 * (progreso * (progreso * 6 - 15) + 10);
        const posicionDeseada = inicio + distancia * progresoSuave;
        const diferencia = posicionDeseada - posicionActual;
        posicionActual += Math.sign(diferencia) * Math.min(Math.abs(diferencia), maximoPorCuadro);

        window.scrollTo(0, posicionActual);

        if (progreso < 1 || Math.abs(posicionDestino - posicionActual) > 0.5) {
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
