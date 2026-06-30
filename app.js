import { products } from './data.js';

let state = {
    cart: JSON.parse(localStorage.getItem('techstore_cart')) || [],
    user: JSON.parse(localStorage.getItem('techstore_user')) || null,
    orders: JSON.parse(localStorage.getItem('techstore_orders')) || []
};

const root = document.getElementById('app-root');
const cartCount = document.getElementById('cart-count');
const authNav = document.getElementById('auth-nav');
const toastContainer = document.getElementById('toast-container');

// --- Core Helper Functions ---
const saveState = () => {
    localStorage.setItem('techstore_cart', JSON.stringify(state.cart));
    localStorage.setItem('techstore_user', JSON.stringify(state.user));
    localStorage.setItem('techstore_orders', JSON.stringify(state.orders));
    updateNavUI();
};

const updateNavUI = () => {
    cartCount.textContent = state.cart.length;
    if (state.user) {
        authNav.innerHTML = `<a href="#/orders" class="nav-link">Orders</a> <a href="#" class="nav-link" onclick="logout(event)" style="margin-left:1rem; color:var(--danger);">Logout</a>`;
    } else {
        authNav.innerHTML = `<a href="#/login" class="nav-link">Sign In</a>`;
    }
};

const formatPrice = (price) => `$${price.toFixed(2)}`;

// --- UX Upgrade: Custom Toast Notifications ---
const showToast = (message, type = 'success') => {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.classList.add('fade-out');
        toast.addEventListener('animationend', () => toast.remove());
    }, 3000);
};

// --- Global Actions ---
window.addToCart = (id) => {
    const product = products.find(p => p.id === id);
    if (product) {
        state.cart.push(product);
        saveState();
        showToast(`${product.name} added to your cart!`, 'success');
    }
};

window.removeFromCart = (index) => {
    state.cart.splice(index, 1);
    saveState();
    router(); 
    showToast(`Item removed from cart.`, 'error');
};

window.handleLogin = (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    state.user = { name: name, email: document.getElementById('email').value };
    saveState();
    window.location.hash = '#/catalog';
    showToast(`Welcome back, ${name}!`, 'success');
};

window.logout = (e) => {
    e.preventDefault();
    state.user = null;
    saveState();
    window.location.hash = '#/';
    showToast(`You have been logged out.`, 'success');
};

window.handleCheckout = (e) => {
    e.preventDefault();
    if (state.cart.length === 0) {
        showToast("Your cart is empty!", 'error');
        return;
    }
    
    const total = state.cart.reduce((sum, item) => sum + item.price, 0);
    const newOrder = {
        id: 'ORD-' + Math.floor(Math.random() * 1000000),
        date: new Date().toLocaleDateString(),
        items: [...state.cart],
        total: total,
    };

    state.orders.unshift(newOrder); 
    state.cart = []; 
    saveState();
    
    window.location.hash = '#/orders';
    showToast(`Payment successful! Order ID: ${newOrder.id}`, 'success');
};

// --- View Components ---
const views = {
    '/': () => `
        <div class="hero">
            <h1>Elevate Your Workspace.</h1>
            <p>Discover premium, meticulously engineered tools designed for modern professionals and creators.</p>
            <a href="#/catalog" class="btn" style="width: auto; padding: 1rem 3rem; font-size: 1.1rem;">Shop the Collection</a>
        </div>
    `,
    
    '/catalog': () => `
        <div class="container">
            <h2 style="font-size: 2rem; margin-bottom: 2rem;">Featured Products</h2>
            <div class="grid">
                ${products.map(p => `
                    <div class="card">
                        <div class="card-image-wrapper">
                            ${p.icon}
                            <span class="stock-badge">${p.stock} in stock</span>
                        </div>
                        <div class="card-content">
                            <span class="card-category">${p.category}</span>
                            <h3>${p.name}</h3>
                            <div class="card-price">${formatPrice(p.price)}</div>
                            <button class="btn" onclick="addToCart(${p.id})">Add to Cart</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `,
    
    '/cart': () => {
        const total = state.cart.reduce((sum, item) => sum + item.price, 0);
        return `
            <div class="container">
                <h1 style="margin-bottom: 2rem;">Shopping Cart</h1>
                ${state.cart.length === 0 ? '<p>Your cart is empty. <a href="#/catalog" style="color:var(--accent);">Continue shopping</a>.</p>' : ''}
                
                <div style="display: flex; flex-direction: column; gap: 1rem;">
                    ${state.cart.map((item, index) => `
                        <div class="list-item">
                            <div style="display: flex; align-items: center; gap: 1rem;">
                                <span style="font-size: 2rem; background: var(--bg-main); padding: 0.5rem; border-radius: 8px;">${item.icon}</span>
                                <div>
                                    <h3 style="font-size: 1.1rem;">${item.name}</h3>
                                    <span style="color: var(--text-secondary); font-size: 0.9rem;">${item.category}</span>
                                </div>
                            </div>
                            <div style="display: flex; align-items: center; gap: 2rem;">
                                <span style="font-weight: 800; font-size: 1.2rem;">${formatPrice(item.price)}</span>
                                <button class="btn btn-danger" style="width: auto; padding: 0.5rem 1rem;" onclick="removeFromCart(${index})">Remove</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                ${state.cart.length > 0 ? `
                    <div style="text-align: right; margin-top: 3rem; padding-top: 2rem; border-top: 1px solid var(--border);">
                        <h2 style="font-size: 1.5rem; margin-bottom: 1rem;">Subtotal: <span style="color: var(--accent);">${formatPrice(total)}</span></h2>
                        ${state.user 
                            ? `<a href="#/checkout" class="btn" style="width: auto; padding: 1rem 3rem;">Secure Checkout</a>`
                            : `<div style="background: #fff8f1; border-left: 4px solid #f97316; padding: 1rem; display: inline-block; text-align: left; margin-bottom: 1rem;"><p style="margin:0; color: #9a3412;">You must be signed in to checkout.</p></div><br><a href="#/login" class="btn" style="width: auto;">Sign In to Continue</a>`
                        }
                    </div>
                ` : ''}
            </div>
        `;
    },

    '/login': () => `
        <div class="container">
            <div class="auth-box">
                <h2 style="text-align: center; margin-bottom: 0.5rem;">Welcome Back</h2>
                <p style="text-align: center; font-size: 0.9rem; margin-bottom: 2rem;">Secure LocalAuth™ Simulation</p>
                <form onsubmit="handleLogin(event)">
                    <div class="form-group">
                        <label>Full Name</label>
                        <input type="text" id="name" class="form-control" required placeholder="Jane Doe">
                    </div>
                    <div class="form-group">
                        <label>Email Address</label>
                        <input type="email" id="email" class="form-control" required placeholder="jane@example.com">
                    </div>
                    <button type="submit" class="btn" style="margin-top: 1rem;">Sign In</button>
                </form>
            </div>
        </div>
    `,

    '/checkout': () => {
        if (!state.user) { window.location.hash = '#/login'; return ''; }
        if (state.cart.length === 0) { window.location.hash = '#/catalog'; return ''; }
        
        return `
            <div class="container">
                <div class="auth-box" style="max-width: 600px;">
                    <h2 style="margin-bottom: 1.5rem;">Secure Checkout</h2>
                    <form onsubmit="handleCheckout(event)">
                        <div class="form-group">
                            <label>Shipping Address for ${state.user.name}</label>
                            <textarea id="address" class="form-control" required rows="3" placeholder="123 Developer Lane..."></textarea>
                        </div>
                        <div class="form-group">
                            <label>Credit Card (Simulation)</label>
                            <input type="text" class="form-control" required placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="19">
                        </div>
                        <button type="submit" class="btn" style="background: var(--success); margin-top: 1rem;">
                            Pay ${formatPrice(state.cart.reduce((s, i) => s + i.price, 0))}
                        </button>
                    </form>
                </div>
            </div>
        `;
    },

    '/orders': () => {
        if (!state.user) { window.location.hash = '#/login'; return ''; }
        return `
            <div class="container">
                <h1 style="margin-bottom: 2rem;">Order History</h1>
                ${state.orders.length === 0 ? '<p>You have no past orders.</p>' : ''}
                ${state.orders.map(order => `
                    <div class="list-item" style="flex-direction: column; align-items: flex-start; gap: 1rem;">
                        <div style="width: 100%; display: flex; justify-content: space-between; border-bottom: 1px solid var(--border); padding-bottom: 1rem;">
                            <strong style="color: var(--accent);">Order #${order.id}</strong>
                            <span style="color: var(--text-secondary);">${order.date}</span>
                        </div>
                        <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
                            ${order.items.map(i => `<span style="background: var(--bg-main); padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.9rem;">${i.icon} ${i.name}</span>`).join('')}
                        </div>
                        <h3 style="margin-top: 1rem;">Total: ${formatPrice(order.total)}</h3>
                    </div>
                `).join('')}
            </div>
        `;
    }
};

const router = () => {
    let path = window.location.hash.replace('#', '') || '/';
    if (!views[path]) path = '/';
    root.innerHTML = views[path]();
};

window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', () => {
    updateNavUI();
    router();
});