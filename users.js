const api_orders = "http://localhost:3000/orders";

// 1. Verificar sesión
const session = JSON.parse(localStorage.getItem("userSession"));
if (!session) {
    window.location.href = "./login.html";
} else {
    document.getElementById("user-welcome").innerText = `Cliente: ${session.email}`;
}

document.addEventListener("DOMContentLoaded", fetchUserOrders);

async function fetchUserOrders() {
    try {
        // FILTRADO: Solo pedimos las órdenes de este usuario específico
        const res = await fetch(`${api_orders}?userId=${session.id}`);
        const orders = await res.json();
        renderUserOrders(orders);
    } catch (error) {
        console.error("Error cargando pedidos:", error);
    }
}

function renderUserOrders(orders) {
    const container = document.getElementById("user-orders-container");
    container.innerHTML = "";

    if (orders.length === 0) {
        container.innerHTML = `
            <div class="card border-0 shadow-sm rounded-4 p-5 text-center">
                <i class="bi bi-bag-x fs-1 text-muted"></i>
                <p class="mt-3 text-muted">Aún no has realizado pedidos.</p>
                <a href="index.html" class="btn btn-success rounded-pill px-4">Ir a comprar</a>
            </div>`;
        return;
    }

    // Mostrar los pedidos (del más nuevo al más viejo)
    orders.reverse().forEach(order => {
        const total = order.items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        
        const itemsHtml = order.items.map(item => `
            <div class="d-flex align-items-center mb-2">
                <img src="${item.image}" class="rounded me-2" style="width: 40px; height: 40px; object-fit: cover;">
                <span class="small flex-grow-1">${item.quantity}x ${item.title}</span>
                <span class="small fw-bold">$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join("");

        container.innerHTML += `
            <div class="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden">
                <div class="card-body p-4">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <div>
                            <h5 class="fw-bold mb-0 text-success">Orden #${order.id}</h5>
                            <small class="text-muted">Estado: <span class="badge bg-light text-success border border-success small">Recibido</span></small>
                        </div>
                        <div class="text-end">
                            <p class="small text-muted mb-0">Total pagado</p>
                            <h4 class="fw-bold text-dark">$${total.toFixed(2)}</h4>
                        </div>
                    </div>
                    <div class="bg-light p-3 rounded-3">
                        ${itemsHtml}
                    </div>
                </div>
            </div>
        `;
    });
}