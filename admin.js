const api_orders = "http://localhost:3000/orders";
let currentOrder = null; // Guardará el objeto de la orden que estamos editando
const editModal = new bootstrap.Modal(document.getElementById('editModal'));

// 1. SEGURIDAD: Solo permite la entrada si es Admin
const session = JSON.parse(localStorage.getItem("userSession"));
if (!session || session.rol !== "admin") {
    window.location.href = "./login.html";
} else {
    // Mostrar nombre del admin en la navbar
    const nameDisplay = document.getElementById("admin-name");
    if (nameDisplay) nameDisplay.innerText = `Hola, ${session.nombre}`;
}

// 2. CARGA INICIAL
document.addEventListener("DOMContentLoaded", fetchOrders);

async function fetchOrders() {
    try {
        const res = await fetch(api_orders);
        const orders = await res.json();
        renderOrders(orders);
    } catch (error) {
        console.error("Error al obtener órdenes:", error);
    }
}

// 3. RENDERIZAR TARJETAS EN EL DASHBOARD
function renderOrders(orders) {
    const container = document.getElementById("orders-container");
    const countBadge = document.getElementById("order-count");
    
    container.innerHTML = "";
    if (countBadge) countBadge.innerText = `${orders.length} Pedidos`;

    orders.forEach(order => {
        // Calcular total de la orden
        const total = order.items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        
        // Crear el listado de productos para la tarjeta
        const itemsHtml = order.items.map(item => `
            <div class="d-flex align-items-center mb-2 small">
                <img src="${item.image}" class="rounded me-2" style="width: 30px; height: 30px; object-fit: cover;">
                <span class="badge bg-success me-2">${item.quantity}</span>
                <span class="flex-grow-1 text-truncate">${item.title}</span>
                <span class="text-muted fw-bold">$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join("");

        container.innerHTML += `
            <div class="col-md-6 col-lg-4">
                <div class="card h-100 shadow-sm border-0 rounded-4 overflow-hidden">
                    <div class="card-header bg-success text-white py-3 d-flex justify-content-between align-items-center">
                        <span class="fw-bold"><i class="bi bi-receipt me-2"></i>Orden #${order.id}</span>
                        <button class="btn btn-sm btn-light" onclick="deleteOrder('${order.id}')">
                            <i class="bi bi-trash text-danger"></i>
                        </button>
                    </div>
                    <div class="card-body">
                        <p class="small text-muted mb-3 border-bottom pb-2">
                            <i class="bi bi-person-circle"></i> ${order.userEmail}
                        </p>
                        <div class="order-items-scroll" style="max-height: 150px; overflow-y: auto;">
                            ${itemsHtml}
                        </div>
                        <hr>
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <span class="fw-bold">Total:</span>
                            <span class="text-success fw-bold fs-4">$${total.toFixed(2)}</span>
                        </div>
                        <button class="btn btn-outline-success w-100 btn-sm rounded-3" onclick="openEditModal('${order.id}')">
                            <i class="bi bi-pencil-square me-1"></i> Gestionar Pedido
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
}

// 4. LÓGICA DEL MODAL DE EDICIÓN (CON IMÁGENES)
async function openEditModal(id) {
    try {
        const res = await fetch(`${api_orders}/${id}`);
        currentOrder = await res.json();

        const modalBody = document.getElementById("edit-modal-body");
        modalBody.innerHTML = ""; // Limpiar modal

        currentOrder.items.forEach((item, index) => {
            modalBody.innerHTML += `
                <div class="mb-3 d-flex align-items-center p-2 border rounded-3 bg-light">
                    <img src="${item.image}" class="rounded me-3 border" style="width: 50px; height: 50px; object-fit: cover;">
                    <div class="flex-grow-1">
                        <label class="form-label mb-0 small fw-bold">${item.title}</label>
                        <div class="d-flex align-items-center mt-1">
                            <input type="number" class="form-control form-control-sm w-50" 
                                   value="${item.quantity}" min="1" 
                                   onchange="updateItemQuantity(${index}, this.value)">
                            <small class="ms-2 text-muted">Cant.</small>
                        </div>
                    </div>
                </div>
            `;
        });

        editModal.show();
    } catch (error) {
        alert("Error al cargar los detalles del pedido.");
    }
}

// Actualizar cantidad en el objeto temporal
function updateItemQuantity(index, value) {
    if (currentOrder) {
        currentOrder.items[index].quantity = parseInt(value);
    }
}

// Guardar cambios en el servidor (PUT)
document.getElementById("save-changes-btn").addEventListener("click", async () => {
    if (currentOrder) {
        try {
            const response = await fetch(`${api_orders}/${currentOrder.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(currentOrder)
            });

            if (response.ok) {
                editModal.hide();
                fetchOrders(); // Refrescar dashboard
            }
        } catch (error) {
            alert("Error al guardar los cambios.");
        }
    }
});

// 5. ELIMINAR PEDIDO
async function deleteOrder(id) {
    if (confirm("¿Estás seguro de que deseas eliminar este pedido?")) {
        try {
            await fetch(`${api_orders}/${id}`, { method: 'DELETE' });
            fetchOrders();
        } catch (error) {
            alert("No se pudo eliminar el pedido.");
        }
    }
}

// 6. CERRAR SESIÓN
function logout() {
    localStorage.removeItem("userSession");
    window.location.href = "./login.html";
}