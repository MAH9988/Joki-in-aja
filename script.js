document.addEventListener('DOMContentLoaded', function() {
    // Service data
    const services = [
        {
            id: 'proofreading',
            title: 'Proofreading & Editing',
            price: 5000,
            unit: 'per halaman',
            desc: 'Penyuntingan tata bahasa, struktur kalimat, dan ejaan.'
        },
        {
            id: 'data_assist',
            title: 'Bimbingan Pengolahan Data',
            price: 2500,
            unit: 'per halaman',
            desc: 'Pendampingan analisis data dan penyusunan tabel/diagram sederhana.'
        },
        {
            id: 'journal_review',
            title: 'Review / Ringkasan Jurnal',
            price: 10000,
            unit: 'per lembar',
            desc: 'Ringkasan dan ulasan singkat jurnal atau artikel akademik.'
        }
    ];

    // Cart functionality
    let cart = [];
    const cartIcon = document.getElementById('cartIcon');
    const cartPopup = document.getElementById('cartPopup');
    const closeCart = document.getElementById('closeCart');
    const cartItems = document.getElementById('cartItems');
    const cartCount = document.getElementById('cartCount');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const checkoutForm = document.getElementById('checkoutForm');
    const checkoutSection = document.getElementById('checkoutSection');

    // Load cart from localStorage
    function loadCart() {
        const savedCart = localStorage.getItem('academicCart');
        if (savedCart) {
            cart = JSON.parse(savedCart);
            updateCartUI();
        }
    }

    // Save cart to localStorage
    function saveCart() {
        localStorage.setItem('academicCart', JSON.stringify(cart));
    }

    // Update cart UI
    function updateCartUI() {
        // Update cart count
        let totalItems = 0;
        cart.forEach(item => {
            totalItems += item.quantity;
        });
        cartCount.textContent = totalItems;

        // Update cart items
        cartItems.innerHTML = '';
        let totalPrice = 0;

        if (cart.length === 0) {
            cartItems.innerHTML = '<p class="empty-cart">Keranjang kosong</p>';
        } else {
            cart.forEach(item => {
                const service = services.find(s => s.id === item.id);
                const subtotal = service.price * item.quantity;
                totalPrice += subtotal;

                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <div class="cart-item-info">
                        <div class="cart-item-title">${service.title}</div>
                        <div class="cart-item-price">Rp ${service.price.toLocaleString('id-ID')} x ${item.quantity} = Rp ${subtotal.toLocaleString('id-ID')}</div>
                    </div>
                    <div class="cart-item-actions">
                        <button class="quantity-btn minus" data-id="${item.id}">-</button>
                        <span class="cart-item-quantity">${item.quantity}</span>
                        <button class="quantity-btn plus" data-id="${item.id}">+</button>
                        <button class="cart-item-remove" data-id="${item.id}">Hapus</button>
                    </div>
                `;
                cartItems.appendChild(cartItem);
            });
        }

        // Update total price
        cartTotal.textContent = `Rp ${totalPrice.toLocaleString('id-ID')}`;
    }

    // Add item to cart
    function addToCart(serviceId, quantity) {
        const existingItem = cart.find(item => item.id === serviceId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({
                id: serviceId,
                quantity: quantity
            });
        }
        
        saveCart();
        updateCartUI();
        
        // Show notification
        showNotification('Item berhasil ditambahkan ke keranjang!');
    }

    // Remove item from cart
    function removeFromCart(serviceId) {
        cart = cart.filter(item => item.id !== serviceId);
        saveCart();
        updateCartUI();
    }

    // Update item quantity
    function updateQuantity(serviceId, change) {
        const item = cart.find(item => item.id === serviceId);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                removeFromCart(serviceId);
            } else {
                saveCart();
                updateCartUI();
            }
        }
    }

    // Show notification
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Format cart items for WhatsApp message
    function formatCartItemsForWhatsApp() {
        let cartItemsText = '';
        
        cart.forEach(item => {
            const service = services.find(s => s.id === item.id);
            const subtotal = service.price * item.quantity;
            
            cartItemsText += `• ${service.title} (${item.quantity} halaman) = Rp${subtotal.toLocaleString('id-ID')}\n`;
        });
        
        return cartItemsText;
    }

    // Calculate total price
    function calculateTotal() {
        let total = 0;
        cart.forEach(item => {
            const service = services.find(s => s.id === item.id);
            total += service.price * item.quantity;
        });
        return total;
    }

    // Open/close cart
    cartIcon.addEventListener('click', () => {
        cartPopup.classList.add('active');
    });

    closeCart.addEventListener('click', () => {
        cartPopup.classList.remove('active');
    });

    // Add event listeners to service cards
    document.querySelectorAll('.service-card').forEach(card => {
        const serviceId = card.getAttribute('data-service-id');
        const quantityInput = card.querySelector('.quantity-input');
        const minusBtn = card.querySelector('.quantity-btn.minus');
        const plusBtn = card.querySelector('.quantity-btn.plus');
        const addToCartBtn = card.querySelector('.add-to-cart');

        // Quantity controls
        minusBtn.addEventListener('click', () => {
            const currentValue = parseInt(quantityInput.value);
            if (currentValue > 1) {
                quantityInput.value = currentValue - 1;
            }
        });

        plusBtn.addEventListener('click', () => {
            const currentValue = parseInt(quantityInput.value);
            quantityInput.value = currentValue + 1;
        });

        // Add to cart button
        addToCartBtn.addEventListener('click', () => {
            const quantity = parseInt(quantityInput.value);
            addToCart(serviceId, quantity);
        });
    });

    // Cart item controls
    cartItems.addEventListener('click', (e) => {
        if (e.target.classList.contains('minus')) {
            const serviceId = e.target.getAttribute('data-id');
            updateQuantity(serviceId, -1);
        } else if (e.target.classList.contains('plus')) {
            const serviceId = e.target.getAttribute('data-id');
            updateQuantity(serviceId, 1);
        } else if (e.target.classList.contains('cart-item-remove')) {
            const serviceId = e.target.getAttribute('data-id');
            removeFromCart(serviceId);
        }
    });

    // Checkout button
    checkoutBtn.addEventListener('click', () => {
        cartPopup.classList.remove('active');
        checkoutSection.scrollIntoView({ behavior: 'smooth' });
    });

    // Form submission - Generate WhatsApp message
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get form data
        const nama = document.getElementById('nama').value;
        const email = document.getElementById('email').value;
        const wa = document.getElementById('wa').value;
        
        // Format WhatsApp message with cart details
        const cartItemsText = formatCartItemsForWhatsApp();
        const totalPrice = calculateTotal();
        
        // Create message with proper line breaks
        const message = `Halo, saya ingin memesan layanan berikut:\n\n${cartItemsText}Total: Rp${totalPrice.toLocaleString('id-ID')}\n\nNama: ${nama}\nNo. WA: ${wa}\n\nMohon konfirmasi ketersediaan dan tenggat waktu pengerjaan. Terima kasih!`;
        
        // WhatsApp number (replace with actual number)
        const whatsappNumber = '62895333292713';
        
        // Create WhatsApp URL with proper encoding
        const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
        
        // Open WhatsApp
        window.open(whatsappURL, '_blank');
    });

    // Initialize
    loadCart();

    // Scroll animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.service-card, .info-box, .checkout-container').forEach(el => {
        el.classList.add('fade-in');
        observer.observe(el);
    });
});