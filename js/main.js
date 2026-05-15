// Datos Centralizados (Lee del Admin en LocalStorage, o usa data.js por defecto)
let catalogo = typeof productos !== 'undefined' ? [...productos] : [];
const adminProds = localStorage.getItem('proboost_products');
if (adminProds) {
    catalogo = JSON.parse(adminProds);
} else {
    // Inicializar localStorage por primera vez
    localStorage.setItem('proboost_products', JSON.stringify(catalogo));
}

// Estado del carrito
let carrito = JSON.parse(localStorage.getItem('proboost_cart')) || [];

document.addEventListener('DOMContentLoaded', () => {
    // 1. Inicializar iconos de Lucide
    lucide.createIcons();

    // 2. Efecto Navbar al hacer scroll
    const navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // 3. Renderizar Productos Destacados (index.html)
    const featuredContainer = document.getElementById('featured-products-container');
    if (featuredContainer) {
        const productosDestacados = catalogo.filter(p => p.destacado);
        renderizarProductos(productosDestacados, featuredContainer);
    }

    // 4. Renderizar Catálogo Completo (catalogo.html)
    const catalogContainer = document.getElementById('full-catalog-container');
    if (catalogContainer) {
        renderizarProductos(catalogo, catalogContainer);
        
        // Filtros
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Actualizar estado activo
                filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                
                const filterValue = e.target.getAttribute('data-filter');
                if (filterValue === 'all') {
                    renderizarProductos(catalogo, catalogContainer);
                } else {
                    const filtrados = catalogo.filter(p => p.categoria === filterValue);
                    renderizarProductos(filtrados, catalogContainer);
                }
            });
        });
    }

    // 5. Renderizar Detalles de Producto (producto.html)
    const detailContainer = document.getElementById('product-detail-container');
    if (detailContainer) {
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id') || 'p1'; // Por defecto muestra el primero
        const producto = catalogo.find(p => p.id === productId);
        
        if (producto) {
            detailContainer.innerHTML = `
                <div>
                    <img src="${producto.imagen}" alt="${producto.titulo}" class="product-hero-img">
                </div>
                <div>
                    <span class="meta-tag">${producto.categoria}</span>
                    <h1 style="font-size: 2.5rem; margin-bottom: 1rem;">${producto.titulo}</h1>
                    <p style="color: var(--text-muted); font-size: 1.1rem; line-height: 1.8;">${producto.descripcion}</p>
                    
                    <div class="price-huge">$${producto.precio.toFixed(2)} <span style="font-size: 1rem; color: var(--text-muted);">USD</span></div>
                    
                    <ul class="benefits-list">
                        <li><i data-lucide="check-circle"></i> Acceso de por vida</li>
                        <li><i data-lucide="check-circle"></i> Actualizaciones gratuitas</li>
                        <li><i data-lucide="check-circle"></i> Soporte prioritario</li>
                    </ul>
                    
                    <div style="display: flex; gap: 1rem; margin-top: 2rem;">
                        <button class="btn btn-primary btn-glow btn-lg" onclick="agregarAlCarrito('${producto.id}')" style="flex: 1;">
                            Añadir al Carrito
                        </button>
                    </div>
                </div>
            `;
            lucide.createIcons();
        } else {
            detailContainer.innerHTML = `<h2>Producto no encontrado</h2>`;
        }
    }

    // 6. Lógica de UI del Carrito (Sidebar)
    actualizarBadgeCarrito();
    renderizarCarritoUI();

    const openCartBtn = document.getElementById('open-cart');
    const closeCartBtn = document.getElementById('close-cart');
    const cartSidebar = document.getElementById('cart-sidebar');

    if (openCartBtn && cartSidebar) {
        openCartBtn.addEventListener('click', () => {
            cartSidebar.style.display = 'flex';
            renderizarCarritoUI();
        });
    }

    if (closeCartBtn && cartSidebar) {
        closeCartBtn.addEventListener('click', () => {
            cartSidebar.style.display = 'none';
        });
    }
});

// Función centralizada para renderizar tarjetas de producto
function renderizarProductos(productosArray, contenedor) {
    contenedor.innerHTML = ''; // Limpiar
    
    if (productosArray.length === 0) {
        contenedor.innerHTML = '<p style="color: var(--text-muted); grid-column: 1/-1; text-align: center;">No se encontraron productos en esta categoría.</p>';
        return;
    }

    productosArray.forEach((producto, index) => {
        const delay = 0.1 + (index * 0.05);
        const cardHTML = `
            <div class="product-card fade-in-up" style="animation-delay: ${delay}s">
                <a href="producto.html?id=${producto.id}" style="display:block;">
                    <img src="${producto.imagen}" alt="${producto.titulo}" class="product-img">
                </a>
                <div class="product-content">
                    <span class="product-category">${producto.categoria}</span>
                    <a href="producto.html?id=${producto.id}"><h3 class="product-title">${producto.titulo}</h3></a>
                    <p class="product-desc">${producto.descripcion}</p>
                    <div class="product-footer">
                        <div class="product-price">$${producto.precio.toFixed(2)}</div>
                        <button class="icon-btn btn-add-cart" aria-label="Añadir al carrito" onclick="agregarAlCarrito('${producto.id}')">
                            <i data-lucide="plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        contenedor.insertAdjacentHTML('beforeend', cardHTML);
    });
    
    lucide.createIcons();
}

// Funciones del Carrito (Estado y LocalStorage)
function agregarAlCarrito(idProducto) {
    const producto = catalogo.find(p => p.id === idProducto);
    if (!producto) return;

    // Verificar si ya está en el carrito
    const existe = carrito.find(item => item.id === idProducto);
    if (existe) {
        // En productos digitales generalmente se compra una sola vez, pero simularemos cantidad
        existe.cantidad += 1;
    } else {
        carrito.push({ ...producto, cantidad: 1 });
    }

    guardarCarrito();
    actualizarBadgeCarrito();
    
    // Feedback visual
    const badge = document.querySelector('.cart-badge');
    if (badge) {
        badge.style.transform = 'scale(1.5)';
        setTimeout(() => badge.style.transform = 'scale(1)', 200);
    }
    
    // Si el sidebar está abierto, actualizarlo
    renderizarCarritoUI();
}

function eliminarDelCarrito(idProducto) {
    carrito = carrito.filter(item => item.id !== idProducto);
    guardarCarrito();
    actualizarBadgeCarrito();
    renderizarCarritoUI();
}

function guardarCarrito() {
    localStorage.setItem('proboost_cart', JSON.stringify(carrito));
}

function actualizarBadgeCarrito() {
    const badges = document.querySelectorAll('.cart-badge');
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    
    badges.forEach(badge => {
        badge.textContent = totalItems;
        if(totalItems > 0) {
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    });
}

function renderizarCarritoUI() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');
    
    if (!cartItemsContainer || !cartTotalElement) return;
    
    cartItemsContainer.innerHTML = '';
    
    if (carrito.length === 0) {
        cartItemsContainer.innerHTML = '<p style="color: var(--text-muted); text-align: center; margin-top: 2rem;">Tu carrito está vacío.</p>';
        cartTotalElement.textContent = '$0.00';
        return;
    }

    let total = 0;

    carrito.forEach(item => {
        total += (item.precio * item.cantidad);
        const itemHTML = `
            <div style="display: flex; gap: 1rem; margin-bottom: 1.5rem; align-items: center;">
                <img src="${item.imagen}" style="width: 60px; height: 60px; border-radius: 8px; object-fit: cover;">
                <div style="flex-grow: 1;">
                    <h4 style="font-size: 0.9rem; margin-bottom: 0.2rem;">${item.titulo}</h4>
                    <span style="color: var(--primary-light); font-weight: bold;">$${item.precio.toFixed(2)}</span>
                    <span style="color: var(--text-muted); font-size: 0.8rem; margin-left: 0.5rem;">x${item.cantidad}</span>
                </div>
                <button class="icon-btn" style="width: 30px; height: 30px;" onclick="eliminarDelCarrito('${item.id}')">
                    <i data-lucide="trash-2" style="width: 16px; height: 16px;"></i>
                </button>
            </div>
        `;
        cartItemsContainer.insertAdjacentHTML('beforeend', itemHTML);
    });

    cartTotalElement.textContent = `$${total.toFixed(2)}`;
    lucide.createIcons();
}
