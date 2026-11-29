
const contenido = document.getElementById("contenidoFormulario");

let etapaActual = 1;

// Almacenaremos temporalmente los datos de cada etapa
const datosSolicitud = {
    nombre_completo: "",
    correo: "",
    telefono: "",
    matricula: "",
    carrera: "",
    motivo: ""
};

// Mostrar la primera etapa
function mostrarEtapa1() {
    etapaActual = 1;

    actualizarProgreso();

    contenido.innerHTML = `
        <h3>Datos personales</h3>

        <div class="campo">
            <label for="nombre">Nombre completo</label>
            <input type="text" id="nombre"
                placeholder="Escribe tu nombre completo" required>
        </div>

        <div class="campo">
            <label for="correo">Correo electrónico</label>
            <input type="email" id="correo"
                placeholder="ejemplo@correo.com" required>
        </div>

        <div class="campo">
            <label for="telefono">Teléfono</label>
            <input type="tel" id="telefono"
                placeholder="8090000000">
        </div>

        <button type="button" id="btnSiguiente">
            Siguiente →
        </button>
    `;

    document.getElementById("btnSiguiente")
        .addEventListener("click", guardarEtapa1);
}

// Guardar datos personales y avanzar
function guardarEtapa1() {
    const nombre = document.getElementById("nombre").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const telefono = document.getElementById("telefono").value.trim();

    if (!nombre || !correo) {
        alert("Completa tu nombre y correo electrónico.");
        return;
    }

    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);

    if (!correoValido) {
        alert("Introduce un correo electrónico válido.");
        return;
    }

    datosSolicitud.nombre_completo = nombre;
    datosSolicitud.correo = correo;
    datosSolicitud.telefono = telefono;

    mostrarEtapa2();
}


// Mostrar segunda etapa
function mostrarEtapa2() {
    etapaActual = 2;

    actualizarProgreso();

    contenido.innerHTML = `
        <h3>Información académica</h3>

        <div class="campo">
            <label for="matricula">Matrícula</label>
            <input
                type="text"
                id="matricula"
                placeholder="Ejemplo: 100000001"
                required
            >
        </div>

        <div class="campo">
            <label for="carrera">Carrera</label>
            <select id="carrera" required>
                <option value="">Selecciona tu carrera</option>
                <option value="Licenciatura en Informática">
                    Licenciatura en Informática
                </option>
                <option value="Ingeniería en Sistemas">
                    Ingeniería en Sistemas
                </option>
                <option value="Contabilidad">
                    Contabilidad
                </option>
                <option value="Administración de Empresas">
                    Administración de Empresas
                </option>
                <option value="Medicina">
                    Medicina
                </option>
                <option value="Otra">
                    Otra
                </option>
            </select>
        </div>

        <button type="button" id="btnAnterior">
            ← Anterior
        </button>

        <button type="button" id="btnSiguiente">
            Siguiente →
        </button>
    `;

    document.getElementById("btnAnterior")
        .addEventListener("click", mostrarEtapa1);

    document.getElementById("btnSiguiente")
        .addEventListener("click", guardarEtapa2);
}

// Guardar información académica
function guardarEtapa2() {
    const matricula = document.getElementById("matricula").value.trim();
    const carrera = document.getElementById("carrera").value;

    if (!matricula || !carrera) {
        alert("Completa tu matrícula y selecciona tu carrera.");
        return;
    }

    datosSolicitud.matricula = matricula;
    datosSolicitud.carrera = carrera;

    mostrarEtapa3();
}


 // Mostrar tercera etapa
function mostrarEtapa3() {
    etapaActual = 3;

    actualizarProgreso();

    contenido.innerHTML = `
        <h3>Motivo de la solicitud</h3>

        <div class="campo">
            <label for="motivo">Describe el motivo de tu solicitud</label>
            <textarea
                id="motivo"
                rows="5"
                placeholder="Explica detalladamente tu solicitud..."
                required
            ></textarea>
        </div>

        <div class="resumen">
            <h4>Resumen de tu información</h4>
            <p><strong>Nombre:</strong> ${datosSolicitud.nombre_completo}</p>
            <p><strong>Correo:</strong> ${datosSolicitud.correo}</p>
            <p><strong>Matrícula:</strong> ${datosSolicitud.matricula}</p>
            <p><strong>Carrera:</strong> ${datosSolicitud.carrera}</p>
        </div>

        <button type="button" id="btnAnterior">
            ← Anterior
        </button>

        <button type="button" id="btnEnviar">
            Enviar solicitud
        </button>
    `;

    document.getElementById("btnAnterior")
        .addEventListener("click", mostrarEtapa2);

    document.getElementById("btnEnviar")
        .addEventListener("click", enviarSolicitud);
}

// Enviar solicitud al backend
async function enviarSolicitud() {
    const motivo = document.getElementById("motivo").value.trim();

    if (!motivo) {
        alert("Debes describir el motivo de tu solicitud.");
        return;
    }

    datosSolicitud.motivo = motivo;

    try {
        const respuesta = await fetch(
            "http://localhost:3000/api/solicitudes",
            {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(datosSolicitud)
            }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje);
        }

        contenido.innerHTML = `
            <div class="exito">
                <h3>¡Solicitud registrada!</h3>
                <p>${resultado.mensaje}</p>
                <p>Número de solicitud: ${resultado.solicitudId}</p>
                <a href="dashboard.html">Volver al panel principal</a>
            </div>
        `;

        document.querySelectorAll(".paso").forEach(paso => {
            paso.classList.add("activo");
        });

    } catch (error) {
        alert("No se pudo enviar la solicitud: " + error.message);
    }
}



// Actualizar indicador de progreso
function actualizarProgreso() {
    document.querySelectorAll(".paso").forEach((paso, indice) => {
        paso.classList.toggle("activo", indice + 1 === etapaActual);
    });
}

// Iniciar formulario
mostrarEtapa1();
