
// Verificar si existe una sesión activa
async function verificarSesion() {
    try {
        const respuesta = await fetch(
            "http://localhost:3000/api/auth/me",
            {
                method: "GET",
                credentials: "include"
            }
        );

        if (!respuesta.ok) {
            window.location.href = "index.html";
            return false;
        }

        const datos = await respuesta.json();

        console.log("Sesión activa:", datos.usuario.nombre);

        return true;

    } catch (error) {
        console.error("Error al verificar sesión:", error);
        alert("No se pudo verificar tu sesión. Comprueba que el servidor esté funcionando.");
        window.location.href = "index.html";
        return false;
    }
}


// Cargar menú dinámico
async function cargarMenu() {
    try {
        const respuesta = await fetch("assets/data/menu.json");

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar el archivo JSON");
        }

        const datos = await respuesta.json();

        const contenedor = document.getElementById("projectsContainer");

        contenedor.innerHTML = "";

        datos.proyectos.forEach(proyecto => {
            const tarjeta = document.createElement("article");

            tarjeta.className = "project-card";

            tarjeta.innerHTML = `
                <div class="project-icon">${proyecto.icono}</div>

                <h3>${proyecto.titulo}</h3>

                <p>${proyecto.descripcion}</p>

                <a href="${proyecto.url}"
                   target="_blank"
                   rel="noopener noreferrer">
                    Abrir proyecto →
                </a>
            `;

            contenedor.appendChild(tarjeta);
        });

        console.log("Menú dinámico cargado correctamente");
        console.log("Total de proyectos:", datos.proyectos.length);

    } catch (error) {
        console.error("Error:", error);

        document.getElementById("projectsContainer").innerHTML =
            "<p>No fue posible cargar los proyectos.</p>";
    }
}


// Cerrar sesión
document.getElementById("logoutBtn").addEventListener("click", async () => {
    try {
        const respuesta = await fetch(
            "http://localhost:3000/api/auth/logout",
            {
                method: "POST",
                credentials: "include"
            }
        );

        if (!respuesta.ok) {
            throw new Error("No se pudo cerrar la sesión.");
        }

        window.location.href = "index.html";

    } catch (error) {
        alert(error.message);
    }
});


// Primero verificar la sesión y después cargar los proyectos
async function iniciarDashboard() {
    const sesionActiva = await verificarSesion();

    if (sesionActiva) {
        await cargarMenu();
    }
}

iniciarDashboard();
