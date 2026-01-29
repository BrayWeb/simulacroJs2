const api_orders = "http://localhost:3000/orders";

// 1. Estado del carrito
let cart = [];

// 2. Seguridad: Verificar que haya alguien logueado para usar la app
const session = JSON.parse(localStorage.getItem("userSession"));
if (!session) {
    window.location.href = "./login.html";
}

// 3. Escuchar clics para agregar productos
document.addEventListener("click", (e) => {
    if (e.target.classList.contains("btn-success") && e.target.innerText === "Add to order") {
        const card = e.target.closest(".card");
        
        const product = {
            title: card.querySelector(".card-title").innerText,
            price: parseFloat(card.querySelector("h5").innerText.replace("$", "")),
            image: card.querySelector("img").src,
            quantity: 1
        };

        addToCart(product);
    }
});

function addToCart(newProduct) {
    const existing = cart.find(item => item.title === newProduct.title);
    if (existing) {
        existing.quantity++;
    } else {
        cart.push(newProduct);
    }
    renderCart();
}

// 4. Función para dibujar el carrito en la columna "Your Order"
function renderCart() {
    const container = document.getElementById("cart-container");
    const totalDisplay = document.getElementById("cart-total");
    const btnConfirm = document.getElementById("btn-confirm");
    
    container.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
        container.innerHTML = '<p class="text-muted text-center py-4">Your cart is empty</p>';
        btnConfirm.disabled = true;
    } else {
        cart.forEach((item) => {
            total += item.price * item.quantity;
            container.innerHTML += `
                <div class="d-flex align-items-center mb-3 border-bottom pb-2">
                    <img src="${item.image}" style="width: 45px; height: 45px; object-fit: cover;" class="rounded me-2 border">
                    <div class="flex-grow-1">
                        <h6 class="mb-0 small fw-bold">${item.title}</h6>
                        <small class="text-muted">${item.quantity} x $${item.price.toFixed(2)}</small>
                    </div>
                    <span class="fw-bold small">$${(item.price * item.quantity).toFixed(2)}</span>
                </div>
            `;
        });
        btnConfirm.disabled = false;
    }
    totalDisplay.innerText = `$${total.toFixed(2)}`;
}

// 5. ¡EL MOMENTO CLAVE! Confirmar el pedido y enviarlo al JSON Server
document.getElementById("btn-confirm").addEventListener("click", async () => {
    
    // Creamos el objeto de la orden con los datos del usuario logueado
    const newOrder = {
        userId: session.id,          // El ID de quien compra
        userEmail: session.email,    // El correo para que el Admin lo vea fácil
        items: cart                  // Todo el arreglo de productos
    };

    try {
        const response = await fetch(api_orders, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newOrder)
        });

        if (response.ok) {
            alert("¡Pedido confirmado! Tu comida está en camino.");
            
            // Limpiamos el carrito después del éxito
            cart = [];
            renderCart();
            
            // Opcional: Mandar al usuario a una página de "Mis Pedidos"
            // window.location.href = "./mis-pedidos.html";
        } else {
            alert("Hubo un error al procesar la orden.");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("No se pudo conectar con el servidor.");
    }
});