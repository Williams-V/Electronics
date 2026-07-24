
   //Adhtech Gadgets - E-commerce Storefront Script

(() => {
    'use strict';

   //whatsapp number for checkout
    const WHATSAPP_NUMBER = '254740916977';

    //products catalog (id, name, category, price, oldPrice, badge, img)
    const products = [
        {
            id: 'p1',
            name: 'Aurora X12 Smartphone',
            category: 'phones',
            price: 54999,
            oldPrice: 62999,
            badge: 'Sale',
            img: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=500&q=60'
        },
        {
            id: 'p2',
            name: 'Nova Lite 5G',
            category: 'phones',
            price: 28999,
            badge: 'New',
            img: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=500&q=60'
        },
        {
            id: 'p3',
            name: 'Zenith Book Pro 14"',
            category: 'laptops',
            price: 119999,
            oldPrice: 134999,
            badge: 'Sale',
            img: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=500&q=60'
        },
        {
            id: 'p4',
            name: 'Flexbook Air 13"',
            category: 'laptops',
            price: 89999,
            img: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=60'
        },
        {
            id: 'p5',
            name: 'EchoBeat Wireless ANC',
            category: 'headphones',
            price: 8999,
            oldPrice: 11999,
            badge: 'Sale',
            img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=60'
        },
        {
            id: 'p6',
            name: 'PulsePods Pro Earbuds',
            category: 'headphones',
            price: 5499,
            badge: 'New',
            img: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=500&q=60'
        },
        {
            id: 'p7',
            name: 'ChronoFit Watch SE',
            category: 'watches',
            price: 12999,
            img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=60'
        },
        {
            id: 'p8',
            name: 'PulseGuard Watch Ultra',
            category: 'watches',
            price: 21999,
            oldPrice: 24999,
            badge: 'Sale',
            img: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=500&q=60'
        },
        
        {
            id: 'p10',
            name: 'VoidStrike Gaming Headset',
            category: 'gaming',
            price: 9499,
            img: 'https://images.unsplash.com/photo-1599669454699-248893623440?auto=format&fit=crop&w=500&q=60'
        },
        {
            id: 'p11',
            name: '65W GaN Fast Charger',
            category: 'accessories',
            price: 2999,
            img: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=500&q=60'
        },
        {
            id: 'p12',
            name: '20,000mAh Power Bank',
            category: 'accessories',
            price: 3999,
            oldPrice: 4999,
            badge: 'Sale',
            img: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=500&q=60'
        }
    ];

    
    let cart = loadFromStorage('adhtech_cart', []);
    let wishlist = loadFromStorage('adhtech_wishlist', []);
    let activeCategory = 'all';
    let searchTerm = '';

    
    function loadFromStorage(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function saveToStorage(key, value) {
        try {
           localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            // storage unavailable — fail silently, app still works in-memory 
        }
    }

    
    function formatKSh(amount) {
        return 'KSh ' + amount.toLocaleString('en-KE');
    }

  
    function injectPreloaderStyles() {
        const style = document.createElement('style');
        style.textContent = `
            #loader{
                position:fixed; inset:0; z-index:99999;
                display:flex; align-items:center; justify-content:center;
                background:var(--bg, #0b0d17);
                transition:opacity .5s ease;
            }
            #loader .spinner{
                width:52px; height:52px;
                border:4px solid rgba(0,198,255,.15);
                border-top-color:var(--accent, #00c6ff);
                border-radius:50%;
                animation:spin .8s linear infinite;
            }
            @keyframes spin{ to{ transform:rotate(360deg); } }
        `;
        document.head.appendChild(style);
    }

    function initPreloader() {
        const loader = document.getElementById('loader');
        if (!loader) return;
        injectPreloaderStyles();
        window.addEventListener('load', () => {
            loader.style.opacity = '0';
            loader.style.pointerEvents = 'none';
            setTimeout(() => loader.remove(), 500);
        });
    }

    
    function initHeaderScroll() {
        const header = document.querySelector('header');
        if (!header) return;
        const toggle = () => {
            header.classList.toggle('scrolled', window.scrollY > 40);
        };
        toggle();
        window.addEventListener('scroll', toggle, { passive: true });
    }

   
    function initTopButton() {
        const btn = document.getElementById('topBtn');
        if (!btn) return;
        window.addEventListener('scroll', () => {
            btn.style.display = window.scrollY > 500 ? 'block' : 'none';
        }, { passive: true });
        btn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ===========================
       CATEGORY FILTER (clickable cards)
    =========================== */
    function initCategoryCards() {
        const cards = document.querySelectorAll('.category-card');
        const categoryMap = ['phones', 'laptops', 'headphones', 'watches', 'gaming', 'accessories'];

        cards.forEach((card, i) => {
            card.style.cursor = 'pointer';
            card.addEventListener('click', () => {
                activeCategory = categoryMap[i] || 'all';
                renderProducts();
                document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    /* ===========================
       SEARCH (magnifying glass toggles an inline search bar)
    =========================== */
    function initSearch() {
        const searchIcon = document.querySelector('.icons .fa-magnifying-glass');
        if (!searchIcon) return;

        const bar = document.createElement('div');
        bar.id = 'search-bar';
        bar.style.cssText = `
            position:fixed; top:0; left:0; width:100%; height:100%;
            background:rgba(11,13,23,.92); backdrop-filter:blur(6px);
            display:none; align-items:flex-start; justify-content:center;
            padding-top:120px; z-index:1200;
        `;
        bar.innerHTML = `
            <div style="width:min(600px,90%);">
                <input id="search-input" type="text" placeholder="Search products..."
                    style="width:100%;padding:16px 22px;border-radius:999px;border:none;
                    font-size:18px;background:#161b2f;color:#fff;outline:none;">
            </div>
        `;
        document.body.appendChild(bar);

        searchIcon.style.cursor = 'pointer';
        searchIcon.addEventListener('click', () => {
            bar.style.display = 'flex';
            document.getElementById('search-input').focus();
        });

        bar.addEventListener('click', (e) => {
            if (e.target === bar) bar.style.display = 'none';
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') bar.style.display = 'none';
        });

        bar.querySelector('#search-input').addEventListener('input', (e) => {
            searchTerm = e.target.value.trim().toLowerCase();
            renderProducts();
        });
    }

    /* ===========================
       PRODUCT RENDERING
    =========================== */
    function getFilteredProducts() {
        return products.filter(p => {
            const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
            const matchesSearch = !searchTerm || p.name.toLowerCase().includes(searchTerm);
            return matchesCategory && matchesSearch;
        });
    }

    function renderProducts() {
        const container = document.getElementById('product-container');
        if (!container) return;

        const list = getFilteredProducts();

        if (list.length === 0) {
            container.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);">
                No products match your search. Try another term or category.</p>`;
            return;
        }

        container.innerHTML = list.map(p => `
            <div class="product" data-id="${p.id}">
                ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
                <div class="wishlist" data-id="${p.id}">
                    <i class="fa-${wishlist.includes(p.id) ? 'solid' : 'regular'} fa-heart"></i>
                </div>
                <div class="img-wrap">
                    <img src="${p.img}" alt="${p.name}" loading="lazy">
                </div>
                <div class="product-info">
                    <h3>${p.name}</h3>
                    <div class="price">
                        ${formatKSh(p.price)}
                        ${p.oldPrice ? `<span class="old">${formatKSh(p.oldPrice)}</span>` : ''}
                    </div>
                    <button class="add-to-cart" data-id="${p.id}">Add to Cart</button>
                </div>
            </div>
        `).join('');

        // wire up buttons for the newly rendered cards
        container.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', () => addToCart(btn.dataset.id));
        });
        container.querySelectorAll('.wishlist').forEach(icon => {
            icon.addEventListener('click', () => toggleWishlist(icon.dataset.id));
        });
    }

    /* ===========================
       WISHLIST
    =========================== */
    function toggleWishlist(id) {
        const idx = wishlist.indexOf(id);
        if (idx > -1) {
            wishlist.splice(idx, 1);
        } else {
            wishlist.push(id);
        }
        saveToStorage('adhtech_wishlist', wishlist);
        renderProducts();
    }

    /* ===========================
       CART
    =========================== */
    function addToCart(id) {
        const product = products.find(p => p.id === id);
        if (!product) return;

        const existing = cart.find(item => item.id === id);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ id, qty: 1 });
        }
        saveToStorage('adhtech_cart', cart);
        renderCart();
        bumpCartIcon();
        openCart();
    }

    function removeFromCart(id) {
        cart = cart.filter(item => item.id !== id);
        saveToStorage('adhtech_cart', cart);
        renderCart();
    }

    function changeQty(id, delta) {
        const item = cart.find(i => i.id === id);
        if (!item) return;
        item.qty += delta;
        if (item.qty <= 0) {
            removeFromCart(id);
        } else {
            saveToStorage('adhtech_cart', cart);
            renderCart();
        }
    }

    function cartTotal() {
        return cart.reduce((sum, item) => {
            const product = products.find(p => p.id === item.id);
            return product ? sum + product.price * item.qty : sum;
        }, 0);
    }

    function cartCount() {
        return cart.reduce((sum, item) => sum + item.qty, 0);
    }

    function bumpCartIcon() {
        const countEl = document.getElementById('cart-count');
        if (!countEl) return;
        countEl.style.animation = 'none';
        // force reflow so the pop animation replays
        void countEl.offsetWidth;
        countEl.style.animation = '';
    }

    function renderCart() {
        const itemsEl = document.getElementById('cart-items');
        const totalEl = document.getElementById('total');
        const countEl = document.getElementById('cart-count');
        if (!itemsEl || !totalEl || !countEl) return;

        if (cart.length === 0) {
            itemsEl.innerHTML = `<p style="color:var(--text-muted);">Your cart is empty.</p>`;
        } else {
            itemsEl.innerHTML = cart.map(item => {
                const product = products.find(p => p.id === item.id);
                if (!product) return '';
                return `
                    <div class="cart-item">
                        <img src="${product.img}" alt="${product.name}">
                        <div style="flex:1;">
                            <h4 style="font-size:15px;margin-bottom:6px;">${product.name}</h4>
                            <div style="display:flex;align-items:center;gap:10px;">
                                <button class="qty-btn" data-id="${product.id}" data-delta="-1"
                                    style="width:26px;height:26px;border:none;border-radius:50%;background:var(--surface);color:#fff;cursor:pointer;">−</button>
                                <span>${item.qty}</span>
                                <button class="qty-btn" data-id="${product.id}" data-delta="1"
                                    style="width:26px;height:26px;border:none;border-radius:50%;background:var(--surface);color:#fff;cursor:pointer;">+</button>
                                <span style="margin-left:auto;color:var(--accent);font-weight:600;">
                                    ${formatKSh(product.price * item.qty)}
                                </span>
                            </div>
                        </div>
                        <i class="fa-solid fa-trash remove-item" data-id="${product.id}"
                            style="cursor:pointer;color:var(--danger);"></i>
                    </div>
                `;
            }).join('');

            itemsEl.querySelectorAll('.qty-btn').forEach(btn => {
                btn.addEventListener('click', () =>
                    changeQty(btn.dataset.id, parseInt(btn.dataset.delta, 10)));
            });
            itemsEl.querySelectorAll('.remove-item').forEach(icon => {
                icon.addEventListener('click', () => removeFromCart(icon.dataset.id));
            });
        }

        totalEl.textContent = formatKSh(cartTotal());
        countEl.textContent = cartCount();
    }

    /* ===========================
       CART OPEN / CLOSE
    =========================== */
    function openCart() {
        document.querySelector('.cart')?.classList.add('active');
        document.querySelector('.cart-overlay')?.classList.add('active');
    }

    function closeCart() {
        document.querySelector('.cart')?.classList.remove('active');
        document.querySelector('.cart-overlay')?.classList.remove('active');
    }

    function initCartToggle() {
        const cartIcon = document.querySelector('.cart-icon');
        const overlay = document.querySelector('.cart-overlay');

        cartIcon?.addEventListener('click', () => {
            const cartEl = document.querySelector('.cart');
            cartEl?.classList.contains('active') ? closeCart() : openCart();
        });

        overlay?.addEventListener('click', closeCart);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeCart();
        });
    }

    /* ===========================
       WHATSAPP CHECKOUT
    =========================== */
    function initCheckout() {
        const checkoutBtn = document.getElementById('checkout');
        if (!checkoutBtn) return;

        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                alert('Your cart is empty. Add a product before checking out.');
                return;
            }

            const lines = cart.map(item => {
                const product = products.find(p => p.id === item.id);
                if (!product) return '';
                return `• ${product.name} x${item.qty} — ${formatKSh(product.price * item.qty)}`;
            }).filter(Boolean);

            const message = [
                'Hello AdhTech Gadgets! I would like to order:',
                '',
                ...lines,
                '',
                `Total: ${formatKSh(cartTotal())}`
            ].join('\n');

            const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
            window.open(url, '_blank');
        });
    }

    /* ===========================
       INIT
    =========================== */
    document.addEventListener('DOMContentLoaded', () => {
        initPreloader();
        initHeaderScroll();
        initTopButton();
        initCategoryCards();
        initSearch();
        initCartToggle();
        initCheckout();
        renderProducts();
        renderCart();
    });

})();