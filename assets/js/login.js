
const formulario = document.getElementById("loginForm");
const mensaje = document.getElementById("mensaje");

formulario.addEventListener("submit", async function(event) {
    event.preventDefault();

    const usuario = document.getElementById("usuario").value.trim();
    const password = document.getElementById("password").value;

    mensaje.textContent = "Verificando credenciales...";
    mensaje.style.color = "#2563eb";

    try {
        const respuesta = await fetch(
            "http://localhost:3000/api/auth/login",
            {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    usuario: usuario,
                    password: password
                })
            }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje);
        }

        mensaje.textContent = "¡Inicio de sesión exitoso!";
        mensaje.style.color = "green";

        // Entrar al panel principal
        window.location.href = "dashboard.html";

    } catch (error) {
        mensaje.textContent = error.message;
        mensaje.style.color = "red";
    }
});
