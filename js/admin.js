// Manejo de Estado (LocalStorage vs default)
let adminProductos = [];

function cargarProductosAdmin() {
    const almacenados = localStorage.getItem('proboost_products');
    if (almacenados) {
        adminProductos = JSON.parse(almacenados);
    } else {
        // Cargar los iniciales desde data.js si LocalStorage está vacío
        adminProductos = typeof productos !== 'undefined' ? [...productos] : [];
        guardarProductosAdmin();
    }
}

function guardarProductosAdmin() {
    localStorage.setItem('proboost_products', JSON.stringify(adminProductos));
    renderizarTablaAdmin();
}

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    cargarProductosAdmin();

    const tbody = document.getElementById('admin-product-list');
    const modal = document.getElementById('product-modal');
    const form = document.getElementById('product-form');
    const btnAdd = document.getElementById('btn-add-product');
    const btnCloseModal = document.getElementById('close-modal');

    // Inicializar tabla
    window.renderizarTablaAdmin = function() {
        if (!tbody) return;
        tbody.innerHTML = '';
        
        document.getElementById('stat-products-count').textContent = adminProductos.length;

        adminProductos.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="color: var(--text-muted); font-size: 0.8rem;">${p.id}</td>
                <td>
                    <div style="display:flex; align-items:center; gap:1rem;">
                        <img src="${p.imagen}" style="width:40px; height:40px; border-radius:4px; object-fit:cover;">
                        <strong>${p.titulo}</strong>
                    </div>
                </td>
                <td><span style="color:var(--primary-light);">${p.categoria}</span></td>
                <td>$${Number(p.precio).toFixed(2)}</td>
                <td>${p.destacado ? '<i data-lucide="star" style="color: #fbbf24;"></i>' : '-'}</td>
                <td>
                    <button class="icon-btn" onclick="editarProducto('${p.id}')"><i data-lucide="edit-2"></i></button>
                    <button class="icon-btn" onclick="eliminarProducto('${p.id}')"><i data-lucide="trash-2"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        lucide.createIcons();
    }

    renderizarTablaAdmin();

    // Eventos Modal
    btnAdd.addEventListener('click', () => {
        form.reset();
        document.getElementById('p-id').value = '';
        document.getElementById('modal-title').textContent = 'Añadir Producto';
        modal.style.display = 'flex';
    });

    btnCloseModal.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    // CRUD: Crear o Actualizar
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('p-id').value;
        const nuevoProducto = {
            id: id || 'p' + Date.now(), // Generar ID si es nuevo
            titulo: document.getElementById('p-titulo').value,
            categoria: document.getElementById('p-categoria').value,
            precio: parseFloat(document.getElementById('p-precio').value),
            imagen: document.getElementById('p-imagen').value,
            descripcion: document.getElementById('p-descripcion').value,
            destacado: document.getElementById('p-destacado').checked
        };

        if (id) {
            // Actualizar
            const index = adminProductos.findIndex(p => p.id === id);
            adminProductos[index] = nuevoProducto;
        } else {
            // Crear
            adminProductos.push(nuevoProducto);
        }

        guardarProductosAdmin();
        modal.style.display = 'none';
        alert('Producto guardado exitosamente.');
    });

    // Funciones globales para botones
    window.editarProducto = function(id) {
        const p = adminProductos.find(p => p.id === id);
        if (!p) return;

        document.getElementById('p-id').value = p.id;
        document.getElementById('p-titulo').value = p.titulo;
        document.getElementById('p-categoria').value = p.categoria;
        document.getElementById('p-precio').value = p.precio;
        document.getElementById('p-imagen').value = p.imagen;
        document.getElementById('p-descripcion').value = p.descripcion;
        document.getElementById('p-destacado').checked = p.destacado;

        document.getElementById('modal-title').textContent = 'Editar Producto';
        modal.style.display = 'flex';
    }

    window.eliminarProducto = function(id) {
        if (confirm('¿Estás seguro de que deseas eliminar este producto?')) {
            adminProductos = adminProductos.filter(p => p.id !== id);
            guardarProductosAdmin();
        }
    }
});
