// WhatsApp Configuration
const whatsappNumber = '+918830681496';

// Cart Management
let cart = [];
let currentProduct = null;

// Create Product Card
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    const isImageUrl = typeof product.image === 'string' && product.image.startsWith('http');
    
    if (isImageUrl) {
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" style="width: 100%; height: 200px; object-fit: cover; border-bottom: 1px solid #d4af37;">
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <div class="product-name">${product.name}</div>
                <div class="product-price">₹${product.price.toLocaleString('en-IN')}</div>
                <div class="product-actions">
                    <button class="btn-view">View</button>
                    <button class="btn-cart">Cart</button>
                </div>
            </div>
        `;
    } else {
        card.innerHTML = `
            <div class="product-image">${product.image}</div>
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <div class="product-name">${product.name}</div>
                <div class="product-price">₹${product.price.toLocaleString('en-IN')}</div>
                <div class="product-actions">
                    <button class="btn-view">View</button>
                    <button class="btn-cart">Cart</button>
                </div>
            </div>
        `;
    }
    
    // Add click event listeners
    const viewBtn = card.querySelector('.btn-view');
    const cartBtn = card.querySelector('.btn-cart');
    const cardElement = card.querySelector('img') || card.querySelector('.product-image');
    
    viewBtn.addEventListener('click', (evt) => {
        evt.stopPropagation();
        openDetails(product.id);
    });
    
    cartBtn.addEventListener('click', (evt) => {
        evt.stopPropagation();
        addToCart(product.id, evt);
    });
    
    cardElement.addEventListener('click', () => openDetails(product.id));
    
    return card;
}

// Open Product Details Modal
function openDetails(productId) {
    // Get all products from current page
    const allProducts = getAllProducts();
    const product = allProducts.find(p => p.id === productId);
    
    if (product) {
        currentProduct = product;
        const modal = document.getElementById('detailsModal');
        if (modal) {
            document.getElementById('modalProductName').textContent = product.name;
            
            const modalImage = document.getElementById('modalProductImage');
            const isImageUrl = typeof product.image === 'string' && product.image.startsWith('http');
            
            if (isImageUrl) {
                modalImage.innerHTML = `<img src="${product.image}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;">`;
            } else {
                modalImage.textContent = product.image;
            }
            
            document.getElementById('modalCategory').textContent = product.category;
            document.getElementById('modalPrice').textContent = `₹${product.price.toLocaleString('en-IN')}`;
            document.getElementById('modalDescription').textContent = product.description;
            document.getElementById('modalFeatures').textContent = product.features;
            
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }
}

// Close Modal
function closeModal() {
    document.getElementById('detailsModal').classList.remove('active');
    document.body.style.overflow = 'auto';
    currentProduct = null;
}

// Add to Cart from Card
function addToCart(productId, event) {
    event.stopPropagation();
    
    const allProducts = getAllProducts();
    const product = allProducts.find(p => p.id === productId);
    
    if (product) {
        const existingItem = cart.find(item => item.id === productId);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        
        showNotification('✅ Added to cart!');
        generateCartMessage();
    }
}

// Add to Cart from Modal
function addToCartFromModal() {
    if (currentProduct) {
        const existingItem = cart.find(item => item.id === currentProduct.id);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ ...currentProduct, quantity: 1 });
        }
        
        showNotification('✅ Added to cart!');
        updateCartDisplay();
        closeModal();
    }
}

// Update Cart Display
function updateCartDisplay() {
    let cartDisplay = document.getElementById('cartDisplay');
    
    if (!cartDisplay) {
        cartDisplay = document.createElement('div');
        cartDisplay.id = 'cartDisplay';
        cartDisplay.className = 'cart-display';
        document.body.appendChild(cartDisplay);
    }
    
    if (cart.length === 0) {
        cartDisplay.innerHTML = `
            <div class="cart-header">
                🛒 Cart <span class="cart-badge">0</span>
                <button class="cart-close-btn" onclick="document.getElementById('cartDisplay').style.display='none'">×</button>
            </div>
            <div class="cart-empty">Your cart is empty</div>
        `;
        return;
    }
    
    let total = 0;
    let itemsHTML = '';
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        itemsHTML += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">₹${item.price.toLocaleString('en-IN')} x ${item.quantity}</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="qty-btn" onclick="updateQuantity(${index}, -1)">−</button>
                    <span class="qty-display">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${index}, 1)">+</button>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${index})">Remove</button>
            </div>
        `;
    });
    
    cartDisplay.innerHTML = `
        <div class="cart-header">
            🛒 Cart <span class="cart-badge">${cart.length}</span>
            <button class="cart-close-btn" onclick="document.getElementById('cartDisplay').style.display='none'">×</button>
        </div>
        <div class="cart-items">
            ${itemsHTML}
        </div>
        <div class="cart-summary">
            <div class="cart-total">
                <span>Subtotal:</span>
                <span class="cart-total-amount">₹${total.toLocaleString('en-IN')}</span>
            </div>
            <div class="cart-actions">
                <button class="cart-action-btn cart-checkout-btn" onclick="redirectToWhatsApp()">WhatsApp Checkout</button>
                <button class="cart-action-btn cart-clear-btn" onclick="clearCart()">Clear</button>
            </div>
        </div>
    `;
    
    cartDisplay.style.display = 'block';
}

// Update Quantity
function updateQuantity(index, change) {
    if (cart[index]) {
        cart[index].quantity += change;
        if (cart[index].quantity <= 0) {
            removeFromCart(index);
        } else {
            updateCartDisplay();
        }
    }
}

// Remove from Cart
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartDisplay();
    showNotification('❌ Removed from cart');
}

// Clear Cart
function clearCart() {
    const userConfirmed = window.confirm('Are you sure you want to clear your cart?');
    if (userConfirmed) {
        cart = [];
        updateCartDisplay();
        showNotification('🗑️ Cart cleared');
    }
}

// Attach clearCart to cart display
document.addEventListener('DOMContentLoaded', function() {
    const addToCartBtn = document.querySelector('.btn-add-cart');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', addToCartFromModal);
    }
});

// Generate Cart Message
function generateCartMessage() {
    if (cart.length === 0) return;
    
    let message = '🛒 *LicenseVault Cart Summary*\n\n';
    let total = 0;
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        message += `${index + 1}. ${item.name}\n   ₹${item.price.toLocaleString('en-IN')} x ${item.quantity} = ₹${itemTotal.toLocaleString('en-IN')}\n\n`;
    });
    
    message += `*Total: ₹${total.toLocaleString('en-IN')}*\n\n`;
    message += 'Please proceed with payment confirmation and delivery details.';
    
    return message;
}

// Redirect to WhatsApp
function redirectToWhatsApp() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const message = generateCartMessage();
    const whatsappUrl = `https://wa.me/${whatsappNumber.replace('+', '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

// Show Notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: #00bcd4;
        color: #0a0a0a;
        padding: 1rem 1.5rem;
        border-radius: 4px;
        font-weight: bold;
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Get All Products (from all product lists)
function getAllProducts() {
    const allProducts = [
        {
            id: 1,
            name: 'Premium Chronograph',
            category: 'Watches',
            price: 24999,
            rating: 5,
            image: 'https://images.pexels.com/photos/279365/pexels-photo-279365.jpeg?w=400&h=400&fit=crop',
            description: 'A sophisticated chronograph watch with precision timing and elegant design.',
            features: 'Stainless steel case, Water resistant, Swiss movement, Leather strap',
            reviews: 156
        },
        {
            id: 2,
            name: 'Elegant Classic',
            category: 'Watches',
            price: 16999,
            rating: 4.5,
            image: 'https://images.pexels.com/photos/248412/pexels-photo-248412.jpeg?w=400&h=400&fit=crop',
            description: 'Timeless elegance meets modern craftsmanship in this classic timepiece.',
            features: 'Gold plated, Sapphire crystal, Automatic movement, Mesh bracelet',
            reviews: 89
        },
        {
            id: 3,
            name: 'Sports Performance',
            category: 'Watches',
            price: 18999,
            rating: 4.8,
            image: 'https://images.pexels.com/photos/277319/pexels-photo-277319.jpeg?w=400&h=400&fit=crop',
            description: 'Built for athletes and adventurers with durability and style.',
            features: 'Titanium body, GPS enabled, 100m water resistant, Digital display',
            reviews: 234
        },
        {
            id: 4,
            name: 'Luxury Gold Edition',
            category: 'Watches',
            price: 45999,
            rating: 5,
            image: 'https://images.pexels.com/photos/276517/pexels-photo-276517.jpeg?w=400&h=400&fit=crop',
            description: 'The epitome of luxury with 18K gold casing and diamond accents.',
            features: '18K gold case, Diamond bezel, Perpetual calendar, Limited edition',
            reviews: 45
        },
        {
            id: 5,
            name: 'Pro Design Suite',
            category: 'Software',
            price: 4999,
            rating: 4.7,
            image: 'https://images.pexels.com/photos/18105/pexels-photo.jpg?w=400&h=400&fit=crop',
            description: 'Professional design tools for creators and digital artists.',
            features: 'Vector editing, 3D modeling, AI-powered tools, 1TB cloud storage',
            reviews: 1240
        },
        {
            id: 6,
            name: 'Security Premium',
            category: 'Software',
            price: 2999,
            rating: 4.6,
            image: 'https://images.pexels.com/photos/3807517/pexels-photo-3807517.jpeg?w=400&h=400&fit=crop',
            description: 'Complete protection for your digital life with advanced security features.',
            features: 'Real-time protection, VPN included, Password manager, 24/7 support',
            reviews: 890
        },
        {
            id: 7,
            name: 'Developer Toolkit',
            category: 'Software',
            price: 3999,
            rating: 4.9,
            image: 'https://images.pexels.com/photos/574070/pexels-photo-574070.jpeg?w=400&h=400&fit=crop',
            description: 'All-in-one development suite for professional programmers.',
            features: 'IDE, Git integration, Debugging tools, AI code completion',
            reviews: 567
        },
        {
            id: 8,
            name: 'Business Analytics Pro',
            category: 'Software',
            price: 5999,
            rating: 4.8,
            image: 'https://images.pexels.com/photos/187041/pexels-photo-187041.jpeg?w=400&h=400&fit=crop',
            description: 'Advanced analytics platform for data-driven business decisions.',
            features: 'Real-time dashboards, ML predictions, Data visualization, API access',
            reviews: 432
        }
    ];
    
    return allProducts;
}

// Close Modal on Outside Click
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('detailsModal');
    if (modal) {
        window.onclick = function(event) {
            if (event.target === modal) {
                closeModal();
            }
        }
    }
    
    // Close on Escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeModal();
        }
    });
    
    // Render product cards on page load
    const watchesContainer = document.getElementById('watchesContainer');
    const softwareContainer = document.getElementById('softwareContainer');
    const storeContainer = document.getElementById('storeContainer');
    const homeGrid = document.getElementById('homeGrid');
    
    if (watchesContainer) {
        const watches = [
            { id: 1, name: 'Premium Chronograph', category: 'Watches', price: 24999, rating: 5, image: '⌚', description: 'A sophisticated chronograph watch with precision timing and elegant design.', features: 'Stainless steel case, Water resistant, Swiss movement, Leather strap', reviews: 156 },
            { id: 2, name: 'Elegant Classic', category: 'Watches', price: 16999, rating: 4.5, image: '⌚', description: 'Timeless elegance meets modern craftsmanship in this classic timepiece.', features: 'Gold plated, Sapphire crystal, Automatic movement, Mesh bracelet', reviews: 89 },
            { id: 3, name: 'Sports Performance', category: 'Watches', price: 18999, rating: 4.8, image: '⌚', description: 'Built for athletes and adventurers with durability and style.', features: 'Titanium body, GPS enabled, 100m water resistant, Digital display', reviews: 234 },
            { id: 4, name: 'Luxury Gold Edition', category: 'Watches', price: 45999, rating: 5, image: '⌚', description: 'The epitome of luxury with 18K gold casing and diamond accents.', features: '18K gold case, Diamond bezel, Perpetual calendar, Limited edition', reviews: 45 }
        ];
        watches.forEach(product => watchesContainer.appendChild(createProductCard(product)));
    }
    
    if (softwareContainer) {
        const software = [
            { id: 5, name: 'Pro Design Suite', category: 'Software', price: 4999, rating: 4.7, image: '💻', description: 'Professional design tools for creators and digital artists.', features: 'Vector editing, 3D modeling, AI-powered tools, 1TB cloud storage', reviews: 1240 },
            { id: 6, name: 'Security Premium', category: 'Software', price: 2999, rating: 4.6, image: '🛡️', description: 'Complete protection for your digital life with advanced security features.', features: 'Real-time protection, VPN included, Password manager, 24/7 support', reviews: 890 },
            { id: 7, name: 'Developer Toolkit', category: 'Software', price: 3999, rating: 4.9, image: '👨‍💻', description: 'All-in-one development suite for professional programmers.', features: 'IDE, Git integration, Debugging tools, AI code completion', reviews: 567 },
            { id: 8, name: 'Business Analytics Pro', category: 'Software', price: 5999, rating: 4.8, image: '📊', description: 'Advanced analytics platform for data-driven business decisions.', features: 'Real-time dashboards, ML predictions, Data visualization, API access', reviews: 432 }
        ];
        software.forEach(product => softwareContainer.appendChild(createProductCard(product)));
    }
    
    if (storeContainer) {
        getAllProducts().forEach(product => storeContainer.appendChild(createProductCard(product)));
    }
    
    if (homeGrid) {
        getAllProducts().slice(0, 4).forEach(product => homeGrid.appendChild(createProductCard(product)));
    }
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);