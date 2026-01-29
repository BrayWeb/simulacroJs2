const api_users = "http://localhost:3000/users";
const button = document.getElementById("button");
const alertDanger = document.getElementById("alert-danger"); // Referencia para mensajes

button.addEventListener("click", async function () {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    // Limpiamos alertas previas
    alertDanger.innerHTML = "";

    if (email === "" || password === "") {
        alertDanger.innerHTML = `<div class="alert alert-danger">Por favor, completa todos los campos.</div>`;
        return;
    }

    try {
        const resUsers = await fetch(api_users);
        const users = await resUsers.json();

        const userFound = users.find(
            user => user.email == email && user.password == password
        );

        if (userFound) {
            console.log("Bienvenido");

            // --- PASO CLAVE: GUARDAR SESIÓN ---
            // Guardamos el objeto usuario (convertido a texto) en la "mochila" del navegador
            localStorage.setItem("userSession", JSON.stringify(userFound));

            // Redirección según rol
            if (userFound.rol == "admin") {
                window.location.href = "./dashboardAdmin.html";
            } else {
                window.location.href = "./index.html";
            }
        } else {
            // Mensaje visual de error
            alertDanger.innerHTML = `<div class="alert alert-danger">Correo o contraseña incorrectos.</div>`;
        }
    } catch (error) {
        console.error("Error", error);
        alertDanger.innerHTML = `<div class="alert alert-danger">Error de conexión con el servidor.</div>`;
    }
});