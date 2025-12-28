// ============================================
// DEEPASHREE MENS - JAVASCRIPT FUNCTIONALITY
// ============================================

// Shopping Cart Management
let cart = [];
let cartCount = 0;
let cartTotal = 0;

// DOM Elements
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');
const cartBtn = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartCountElement = document.getElementById('cartCount');
const cartTotalElement = document.getElementById('cartTotal');
const searchBtn = document.getElementById('searchBtn');
const searchOverlay = document.getElementById('searchOverlay');
const closeSearch = document.getElementById('closeSearch');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');
const quickViewModal = document.getElementById('quickViewModal');
const contactForm = document.getElementById('contactForm');

// ===== MOBILE MENU TOGGLE =====
hamburger?.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
});

// Close menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
    });
});

// ===== CART FUNCTIONALITY =====
function addToCart(name, price, category, imageUrl) {
    // Validate inputs
    if (!name || !price || !category) {
        console.error('Invalid cart item data');
        return;
    }
    
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            name: name,
            price: price,
            category: category,
            imageUrl: imageUrl || getCategoryImage(category), // Store image URL
            quantity: 1
        });
    }
    
    updateCart();
    showNotification(`${name} added to cart!`);
}

// Helper function to get category-based image as fallback
function getCategoryImage(category) {
    const categoryImages = {
        'shirts': 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=200',
        'pants': 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=200',
        'tshirts': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200',
        'traditional': 'https://images.unsplash.com/photo-1622519407650-3df9883f76e6?w=200',
        'outerwear': 'https://images.unsplash.com/photo-1587976711519-80ff09d5d6cc?w=200',
        'hoodies': 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=200',
        'clearance': 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=200'
    };
    return categoryImages[category] || 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=200';
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCart();
    showNotification('Item removed from cart');
}

function updateCart() {
    // Recalculate from actual cart data
    cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    // Update UI elements
    if (cartCountElement) {
        cartCountElement.textContent = cartCount;
        // Hide badge if cart is empty
        if (cartCount === 0) {
            cartCountElement.style.display = 'none';
        } else {
            cartCountElement.style.display = 'inline-block';
        }
    }
    
    if (cartTotalElement) {
        // Handle NaN case
        const displayTotal = isNaN(cartTotal) ? 0 : cartTotal;
        cartTotalElement.textContent = `₹${displayTotal.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
    }
    
    if (cartItems) {
        if (cart.length === 0) {
            cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        } else {
            cartItems.innerHTML = cart.map((item, index) => {
                // Use stored image URL or fallback to category image
                const imageUrl = item.imageUrl || getCategoryImage(item.category);
                
                // Debug logging
                console.log('Cart item:', item.name, 'Image URL:', imageUrl);
                
                return `
                    <div class="cart-item">
                        <div class="cart-item-image">
                            <img src="${imageUrl}" alt="${item.name}" onerror="console.error('Failed to load image:', this.src)">
                        </div>
                        <div class="cart-item-info">
                            <div class="cart-item-name">${item.name}</div>
                            <div class="cart-item-category">${item.category}</div>
                            <div class="cart-item-price">₹${item.price.toFixed(0)} x ${item.quantity}</div>
                        </div>
                        <button class="cart-item-remove" onclick="removeFromCart(${index})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `;
            }).join('');
        }
    }
    
    // Save cart to localStorage - USER SPECIFIC!
    const customerSession = localStorage.getItem('customerSession');
    if (customerSession) {
        const session = JSON.parse(customerSession);
        localStorage.setItem('cart_' + session.customerId, JSON.stringify(cart));
    } else {
        // Guest cart (not logged in)
        localStorage.setItem('cart_guest', JSON.stringify(cart));
    }
}

function loadCart() {
    try {
        // Check if customer is logged in
        const customerSession = localStorage.getItem('customerSession');
        let cartKey = 'cart_guest'; // Default to guest cart
        
        if (customerSession) {
            const session = JSON.parse(customerSession);
            cartKey = 'cart_' + session.customerId; // Load customer-specific cart
        }
        
        const savedCart = localStorage.getItem(cartKey);
        if (savedCart) {
            const parsedCart = JSON.parse(savedCart);
            // Validate cart data
            if (Array.isArray(parsedCart)) {
                // Filter out any invalid items
                cart = parsedCart.filter(item => 
                    item.name && 
                    typeof item.price === 'number' && 
                    !isNaN(item.price) &&
                    item.category && 
                    item.quantity > 0
                );
                // If cart had invalid data, save the cleaned version
                if (cart.length !== parsedCart.length) {
                    localStorage.setItem(cartKey, JSON.stringify(cart));
                }
            } else {
                // Invalid cart format, clear it
                cart = [];
                localStorage.removeItem(cartKey);
            }
        } else {
            // No saved cart
            cart = [];
        }
        updateCart();
    } catch (error) {
        console.error('Error loading cart:', error);
        cart = [];
        updateCart();
    }
}

// Toggle Cart Sidebar
cartBtn?.addEventListener('click', () => {
    cartSidebar.classList.add('active');
});

closeCart?.addEventListener('click', () => {
    cartSidebar.classList.remove('active');
});

// Close cart when clicking outside
document.addEventListener('click', (e) => {
    if (cartSidebar.classList.contains('active') && 
        !cartSidebar.contains(e.target) && 
        !cartBtn.contains(e.target)) {
        cartSidebar.classList.remove('active');
    }
});

// ===== CHECKOUT FUNCTION =====
function proceedToCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    
    // Close cart sidebar
    cartSidebar.classList.remove('active');
    
    // Open checkout modal
    openCheckoutModal();
}

// Legacy checkout function (for backward compatibility)
function checkout() {
    proceedToCheckout();
}

// ===== CHECKOUT MODAL FUNCTIONS =====
function openCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    const itemsList = document.getElementById('checkoutItemsList');
    
    // Load cart items
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    
    // Check if customer is logged in and auto-fill form
    const customerSession = localStorage.getItem('customerSession');
    if (customerSession) {
        const customer = JSON.parse(customerSession);
        document.getElementById('customerName').value = customer.name || '';
        document.getElementById('customerEmail').value = customer.email || '';
        // Phone will be filled if available from customer data
        const customers = JSON.parse(localStorage.getItem('customers') || '[]');
        const customerData = customers.find(c => c.email === customer.email);
        if (customerData && customerData.phone) {
            document.getElementById('customerPhone').value = customerData.phone;
        }
    }
    
    // Display cart items in checkout
    itemsList.innerHTML = cart.map(item => {
        // Use stored image URL or fallback to category image
        const imageUrl = item.imageUrl || getCategoryImage(item.category);
        
        return `
            <div class="checkout-item">
                <img src="${imageUrl}" alt="${item.name}">
                <div class="checkout-item-info">
                    <h4>${item.name}</h4>
                    <p>${item.category} • Qty: ${item.quantity}</p>
                </div>
                <div class="checkout-item-price">₹${(item.price * item.quantity).toLocaleString('en-IN')}</div>
            </div>
        `;
    }).join('');
    
    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal;
    
    document.getElementById('checkoutSubtotal').textContent = '₹' + subtotal.toLocaleString('en-IN');
    document.getElementById('checkoutTotal').textContent = '₹' + total.toLocaleString('en-IN');
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    
    // Reset form
    document.getElementById('checkoutFormMain').reset();
    document.querySelectorAll('.payment-option').forEach(option => {
        option.classList.remove('selected');
    });
}

function selectPaymentMethod(method) {
    document.querySelectorAll('.payment-option').forEach(option => {
        option.classList.remove('selected');
    });
    event.target.closest('.payment-option').classList.add('selected');
    document.getElementById('payment' + method.toUpperCase()).checked = true;
}

// Handle checkout form submission
document.addEventListener('DOMContentLoaded', () => {
    const checkoutForm = document.getElementById('checkoutFormMain');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const customerName = document.getElementById('customerName').value;
            const customerPhone = document.getElementById('customerPhone').value;
            const customerEmail = document.getElementById('customerEmail').value;
            const customerAddress = document.getElementById('customerAddress').value;
            
            // Get selected payment method
            const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked');
            
            if (!paymentMethod) {
                showNotification('Please select a payment method', 'error');
                return;
            }
            
            // Calculate total
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            // Create order object
            const order = {
                id: generateOrderId(),
                customerName: customerName,
                customerPhone: customerPhone,
                customerEmail: customerEmail,
                customerAddress: customerAddress,
                items: [...cart],
                total: total,
                paymentMethod: paymentMethod.value,
                status: 'pending',
                date: new Date().toISOString()
            };
            
            // Save order to localStorage
            const orders = JSON.parse(localStorage.getItem('orders') || '[]');
            orders.push(order);
            localStorage.setItem('orders', JSON.stringify(orders));
            
            // If customer is logged in, also update their customer record
            const customerSession = localStorage.getItem('customerSession');
            if (customerSession) {
                const session = JSON.parse(customerSession);
                const customers = JSON.parse(localStorage.getItem('customers') || '[]');
                const customerIndex = customers.findIndex(c => c.email === session.email);
                if (customerIndex !== -1) {
                    // Add order ID to customer's order history
                    if (!customers[customerIndex].orders) {
                        customers[customerIndex].orders = [];
                    }
                    customers[customerIndex].orders.push(order.id);
                    localStorage.setItem('customers', JSON.stringify(customers));
                }
            }
            
            // Clear cart
            cart = [];
            updateCart();
            
            // Close checkout modal
            closeCheckoutModal();
            
            // Show success message
            showOrderSuccessModal(order);
        });
    }
});

function generateOrderId() {
    return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

function showOrderSuccessModal(order) {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(26, 26, 46, 0.95);
        backdrop-filter: blur(10px);
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem;
        animation: fadeIn 0.3s;
    `;
    
    modal.innerHTML = `
        <div style="background: white; border-radius: 24px; max-width: 600px; width: 100%; padding: 3rem; text-align: center; animation: slideUp 0.4s;">
            <div style="width: 80px; height: 80px; background: linear-gradient(135deg, #10b981, #059669); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem;">
                <i class="fas fa-check" style="font-size: 3rem; color: white;"></i>
            </div>
            
            <h2 style="font-size: 2rem; color: var(--primary-color); margin-bottom: 1rem; font-family: 'Playfair Display', serif;">Order Placed Successfully!</h2>
            
            <p style="font-size: 1.1rem; color: var(--light-text); margin-bottom: 2rem;">
                Thank you for your order, ${order.customerName}!<br>
                Your order ID is: <strong>#${order.id.substring(0, 12).toUpperCase()}</strong>
            </p>
            
            <div style="background: var(--light-bg); padding: 1.5rem; border-radius: 16px; margin-bottom: 2rem; text-align: left;">
                <h3 style="margin-bottom: 1rem; color: var(--primary-color);">Order Summary</h3>
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <span>Items:</span>
                    <span><strong>${order.items.length} items</strong></span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <span>Payment:</span>
                    <span><strong>${order.paymentMethod.toUpperCase()}</strong></span>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 1.3rem; color: var(--success-color); font-weight: 800; margin-top: 1rem; padding-top: 1rem; border-top: 2px solid var(--border-color);">
                    <span>Total:</span>
                    <span>₹${order.total.toLocaleString('en-IN')}</span>
                </div>
            </div>
            
            <p style="color: var(--light-text); margin-bottom: 2rem; font-size: 0.95rem;">
                <i class="fas fa-info-circle"></i> We'll contact you soon on <strong>${order.customerPhone}</strong> to confirm your order.
            </p>
            
            <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
                <button onclick="this.closest('.modal').remove(); document.body.style.overflow='auto';" style="flex: 1; min-width: 200px; padding: 1rem; background: linear-gradient(135deg, var(--highlight-color), #c13c54); color: white; border: none; border-radius: 12px; font-weight: 700; cursor: pointer; font-size: 1rem; transition: all 0.3s;">
                    <i class="fas fa-shopping-bag"></i> Continue Shopping
                </button>
                <button onclick="window.open('https://wa.me/919876543210?text=Hi%2C%20I%20just%20placed%20order%20%23${order.id.substring(0, 12)}', '_blank')" style="flex: 1; min-width: 200px; padding: 1rem; background: linear-gradient(135deg, #25D366, #128C7E); color: white; border: none; border-radius: 12px; font-weight: 700; cursor: pointer; font-size: 1rem; transition: all 0.3s;">
                    <i class="fab fa-whatsapp"></i> Contact Us
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Send WhatsApp notification (silent)
    sendWhatsAppNotification(order);
}

function sendWhatsAppNotification(order) {
    // Format order details for WhatsApp
    const itemsList = order.items.map(item => 
        `- ${item.name} x${item.quantity} = ₹${(item.price * item.quantity).toLocaleString('en-IN')}`
    ).join('%0A');
    
    const message = `🛍️ *NEW ORDER RECEIVED*%0A%0A` +
                   `*Order ID:* ${order.id.substring(0, 12).toUpperCase()}%0A` +
                   `*Customer:* ${order.customerName}%0A` +
                   `*Phone:* ${order.customerPhone}%0A` +
                   `*Email:* ${order.customerEmail}%0A%0A` +
                   `*Items:*%0A${itemsList}%0A%0A` +
                   `*Total Amount:* ₹${order.total.toLocaleString('en-IN')}%0A` +
                   `*Payment Method:* ${order.paymentMethod.toUpperCase()}%0A%0A` +
                   `*Delivery Address:*%0A${order.customerAddress.replace(/\n/g, '%0A')}`;
    
    // Optional: Auto-send to your WhatsApp
    // Uncomment to enable auto-notification
    // window.open(`https://wa.me/919876543210?text=${message}`, '_blank');
}

// ===== SEARCH FUNCTIONALITY =====
searchBtn?.addEventListener('click', () => {
    searchOverlay.classList.add('active');
    setTimeout(() => searchInput.focus(), 100);
});

closeSearch?.addEventListener('click', () => {
    searchOverlay.classList.remove('active');
    searchInput.value = '';
    document.getElementById('searchResults').innerHTML = '';
    document.getElementById('searchResultsInfo').innerHTML = '';
});

searchOverlay?.addEventListener('click', (e) => {
    if (e.target === searchOverlay) {
        searchOverlay.classList.remove('active');
        searchInput.value = '';
        document.getElementById('searchResults').innerHTML = '';
        document.getElementById('searchResultsInfo').innerHTML = '';
    }
});

// Close search on ESC key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchOverlay?.classList.contains('active')) {
        searchOverlay.classList.remove('active');
        searchInput.value = '';
        document.getElementById('searchResults').innerHTML = '';
        document.getElementById('searchResultsInfo').innerHTML = '';
    }
});

// Add to cart from search results
function addToCartFromSearch(name, priceStr, category, imageUrl) {
    const price = parseFloat(priceStr.replace('₹', '').replace(/,/g, '').trim());
    if (!isNaN(price)) {
        addToCart(name, price, category, imageUrl);
        // Optional: close search after adding
        // searchOverlay.classList.remove('active');
    }
}

// Search products
searchInput?.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase().trim();
    const productCards = document.querySelectorAll('.product-card');
    const searchResults = document.getElementById('searchResults');
    const searchResultsInfo = document.getElementById('searchResultsInfo');
    let foundProducts = [];
    
    if (searchTerm === '') {
        searchResults.innerHTML = '';
        searchResultsInfo.innerHTML = '<p style="color: #9ca3af;">Start typing to search for products...</p>';
        return;
    }
    
    productCards.forEach(card => {
        const productName = card.querySelector('.product-name')?.textContent.toLowerCase() || '';
        const productDesc = card.querySelector('.product-description')?.textContent.toLowerCase() || '';
        const category = card.getAttribute('data-category')?.toLowerCase() || '';
        const priceElement = card.querySelector('.product-price');
        const imageElement = card.querySelector('.product-image img');
        
        if (productName.includes(searchTerm) || productDesc.includes(searchTerm) || category.includes(searchTerm)) {
            foundProducts.push({
                name: card.querySelector('.product-name')?.textContent || '',
                description: card.querySelector('.product-description')?.textContent || '',
                price: priceElement?.textContent || '',
                image: imageElement?.src || '',
                category: category
            });
        }
    });
    
    // Display results
    if (foundProducts.length === 0) {
        searchResultsInfo.innerHTML = `<p style="color: #ef4444;"><i class="fas fa-search"></i> No products found for "${searchTerm}"</p>`;
        searchResults.innerHTML = '';
    } else {
        searchResultsInfo.innerHTML = `<p style="color: #10b981;"><i class="fas fa-check-circle"></i> Found ${foundProducts.length} product${foundProducts.length > 1 ? 's' : ''}</p>`;
        
        searchResults.innerHTML = foundProducts.map(product => `
            <div class="product-card" style="background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}" style="width: 100%; height: 250px; object-fit: cover;">
                </div>
                <div class="product-info" style="padding: 1.5rem;">
                    <h3 class="product-name" style="color: #1f2937; margin-bottom: 0.5rem;">${product.name}</h3>
                    <p class="product-description" style="color: #6b7280; font-size: 0.9rem; margin-bottom: 1rem;">${product.description}</p>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span class="product-price" style="font-size: 1.3rem; font-weight: 700; color: var(--highlight-color);">${product.price}</span>
                        <button class="btn-add-cart" style="padding: 0.6rem 1.2rem; background: var(--highlight-color); color: white; border: none; border-radius: 8px; cursor: pointer;" onclick="addToCartFromSearch('${product.name}', '${product.price}', '${product.category}', '${product.image}')">
                            <i class="fas fa-shopping-cart"></i> Add
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }
});

// ===== NAVIGATION - Scroll to Section =====
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        const subsection = element.closest('.subsection');
        if (subsection && subsection.classList.contains('collapsed')) {
            subsection.classList.remove('collapsed');
        }
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// ===== SUBSECTION TOGGLE =====
function toggleSubsection(header) {
    const subsection = header.closest('.subsection');
    subsection.classList.toggle('collapsed');
}

// ===== FILTER FUNCTIONALITY =====
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Update active button
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const category = btn.getAttribute('data-category');
        const productCards = document.querySelectorAll('.product-card');
        
        productCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            
            if (category === 'all' || cardCategory === category) {
                card.style.display = 'block';
                card.style.animation = 'fadeIn 0.6s';
            } else {
                card.style.display = 'none';
            }
        });
        
        // Scroll to appropriate section
        if (category === 'clearance') {
            document.getElementById('clearance')?.scrollIntoView({ behavior: 'smooth' });
        } else if (category !== 'all') {
            document.getElementById(category)?.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// ===== COUNTDOWN TIMER FOR CLEARANCE SALE =====
function startCountdown() {
    // Set sale end date (3 days from now)
    const saleEndDate = new Date();
    saleEndDate.setDate(saleEndDate.getDate() + 3);
    saleEndDate.setHours(23, 59, 59, 999);
    
    function updateCountdown() {
        const now = new Date().getTime();
        const distance = saleEndDate - now;
        
        if (distance < 0) {
            // Sale ended
            document.getElementById('days').textContent = '00';
            document.getElementById('hours').textContent = '00';
            document.getElementById('minutes').textContent = '00';
            document.getElementById('seconds').textContent = '00';
            return;
        }
        
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        document.getElementById('days').textContent = String(days).padStart(2, '0');
        document.getElementById('hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
    }
    
    // Update countdown every second
    updateCountdown();
    setInterval(updateCountdown, 1000);
}

// ===== QUICK VIEW MODAL =====
let currentQuickViewProduct = {};

function openQuickView(name, category, price, imageUrl) {
    currentQuickViewProduct = { name, category, price, imageUrl };
    
    document.getElementById('modalTitle').textContent = name;
    document.getElementById('modalCategory').textContent = category;
    document.getElementById('modalPrice').textContent = price;
    
    // Use provided image URL or fallback to category-based image
    let finalImageUrl = imageUrl;
    
    if (!finalImageUrl) {
        // Fallback: Set appropriate image based on category
        if (category === 'shirts') {
            finalImageUrl = 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600';
        } else if (category === 'pants') {
            finalImageUrl = 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600';
        } else if (category === 'tshirts') {
            finalImageUrl = 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600';
        } else if (category === 'traditional') {
            finalImageUrl = 'https://images.unsplash.com/photo-1622519407650-3df9883f76e6?w=600';
        } else if (category === 'outerwear') {
            finalImageUrl = 'https://images.unsplash.com/photo-1587976711519-80ff09d5d6cc?w=600';
        } else if (category === 'hoodies') {
            finalImageUrl = 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600';
        } else if (category === 'clearance') {
            finalImageUrl = 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600';
        } else {
            finalImageUrl = 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600';
        }
    }
    
    // Change size parameter for higher quality
    finalImageUrl = finalImageUrl.replace('?w=200', '?w=800').replace('?w=500', '?w=800');
    
    document.getElementById('modalImage').src = finalImageUrl;
    quickViewModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeQuickView() {
    quickViewModal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

function addToCartFromModal() {
    // Remove currency symbol (₹) and parse as float
    const priceString = currentQuickViewProduct.price.replace('₹', '').replace(/,/g, '').trim();
    const price = parseFloat(priceString);
    
    if (isNaN(price)) {
        showNotification('Error: Invalid price', 'error');
        console.error('Invalid price:', currentQuickViewProduct.price);
        return;
    }
    
    addToCart(
        currentQuickViewProduct.name, 
        price, 
        currentQuickViewProduct.category,
        currentQuickViewProduct.imageUrl // Pass the image URL
    );
    closeQuickView();
}

// Close modal when clicking outside
quickViewModal?.addEventListener('click', (e) => {
    if (e.target === quickViewModal) {
        closeQuickView();
    }
});

// Size selector in modal
document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

// ===== SMOOTH SCROLLING =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ===== STICKY HEADER =====
let lastScroll = 0;
const header = document.querySelector('.header');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll <= 0) {
        header.classList.remove('scroll-up');
        return;
    }
    
    if (currentScroll > lastScroll && currentScroll > 100) {
        // Scrolling down
        header.style.transform = 'translateY(-100%)';
    } else {
        // Scrolling up
        header.style.transform = 'translateY(0)';
    }
    
    lastScroll = currentScroll;
});

// ===== CONTACT FORM =====
contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(contactForm);
    
    // In a real application, you would send this to a server
    showNotification('Thank you for your message! We will get back to you soon.', 'success');
    contactForm.reset();
});

// ===== NEWSLETTER FORM =====
document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = form.querySelector('input[type="email"]').value;
        
        if (email) {
            showNotification('Thank you for subscribing to our newsletter!', 'success');
            form.reset();
        }
    });
});

// ===== NOTIFICATION SYSTEM =====
function showNotification(message, type = 'success') {
    // Remove existing notification if any
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#27ae60' : '#e74c3c'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 5px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        z-index: 9999;
        display: flex;
        align-items: center;
        gap: 0.8rem;
        animation: slideInRight 0.3s, fadeOut 0.3s 2.7s;
        font-weight: 500;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// ===== LAZY LOADING IMAGES =====
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src || img.src;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });
    
    document.querySelectorAll('.product-image img').forEach(img => {
        imageObserver.observe(img);
    });
}

// ===== PARALLAX EFFECT FOR HERO =====
window.addEventListener('scroll', () => {
    const hero = document.querySelector('.hero');
    if (hero) {
        const scrolled = window.pageYOffset;
        hero.style.backgroundPositionY = scrolled * 0.5 + 'px';
    }
});

// ===== PRODUCT CARD ANIMATIONS =====
if ('IntersectionObserver' in window) {
    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1
    });
    
    document.querySelectorAll('.product-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s, transform 0.6s';
        cardObserver.observe(card);
    });
}

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', (e) => {
    // Escape key closes modals and sidebars
    if (e.key === 'Escape') {
        searchOverlay.classList.remove('active');
        cartSidebar.classList.remove('active');
        closeQuickView();
    }
    
    // Ctrl/Cmd + K opens search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchOverlay.classList.add('active');
        searchInput.focus();
    }
});

// ===== ANALYTICS (Placeholder) =====
function trackEvent(eventName, eventData) {
    // In a real application, you would send this to your analytics service
    console.log('Event:', eventName, eventData);
}

// Track product views
document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', () => {
        const productName = card.querySelector('.product-name').textContent;
        trackEvent('Product Viewed', { product: productName });
    });
});

// ===== INITIALIZE ON PAGE LOAD =====
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    startCountdown(); // Start clearance sale countdown
    
    // Update account button based on login status
    const accountBtn = document.getElementById('accountBtn');
    const customerSession = localStorage.getItem('customerSession');
    
    if (accountBtn && customerSession) {
        const session = JSON.parse(customerSession);
        accountBtn.href = 'customer-dashboard.html';
        accountBtn.title = 'My Account - ' + session.name;
    }
    
    // Enhance all Quick View buttons to pass the correct image
    document.querySelectorAll('.btn-quick-view').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            // Get the product card
            const productCard = this.closest('.product-card');
            if (productCard) {
                const img = productCard.querySelector('.product-image img');
                const imageUrl = img ? img.src : null;
                
                // Extract parameters from onclick attribute
                const onclickAttr = this.getAttribute('onclick');
                if (onclickAttr) {
                    // Parse the function call
                    const match = onclickAttr.match(/openQuickView\('([^']+)',\s*'([^']+)',\s*'([^']+)'\)/);
                    if (match) {
                        const [, name, category, price] = match;
                        openQuickView(name, category, price, imageUrl);
                    }
                }
            }
        });
    });
    
    // Enhance all "Add to Cart" buttons to pass the correct image
    document.querySelectorAll('.btn-add-cart').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            // Get the product card
            const productCard = this.closest('.product-card');
            if (productCard) {
                const img = productCard.querySelector('.product-image img');
                const imageUrl = img ? img.src : null;
                
                // Extract parameters from onclick attribute
                const onclickAttr = this.getAttribute('onclick');
                if (onclickAttr) {
                    // Parse the function call: addToCart('name', price, 'category')
                    const match = onclickAttr.match(/addToCart\('([^']+)',\s*(\d+),\s*'([^']+)'\)/);
                    if (match) {
                        const [, name, price, category] = match;
                        addToCart(name, parseFloat(price), category, imageUrl);
                    }
                }
            }
        });
    });
    
    // Add smooth fade-in animation to sections
    const sections = document.querySelectorAll('.products-section');
    sections.forEach((section, index) => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = 'opacity 0.8s, transform 0.8s';
        
        setTimeout(() => {
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
        }, index * 100);
    });
    
    // Show welcome notification
    setTimeout(() => {
        const customerSession = localStorage.getItem('customerSession');
        if (customerSession) {
            const session = JSON.parse(customerSession);
            showNotification(`Welcome back, ${session.name}! 🎉`, 'success');
        } else {
            showNotification('Welcome to Deepashree Mens! 🎉', 'success');
        }
    }, 1000);
});

// ===== CURSOR EFFECT (Optional Enhancement) =====
document.addEventListener('mousemove', (e) => {
    const cursor = document.querySelector('.custom-cursor');
    if (cursor) {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    }
});

// ===== SCROLL TO TOP BUTTON =====
const createScrollTopBtn = () => {
    const btn = document.createElement('button');
    btn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    btn.className = 'scroll-top-btn';
    btn.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: var(--secondary-color);
        color: white;
        border: none;
        cursor: pointer;
        display: none;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 1000;
        transition: all 0.3s;
    `;
    
    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            btn.style.display = 'flex';
        } else {
            btn.style.display = 'none';
        }
    });
    
    document.body.appendChild(btn);
};

createScrollTopBtn();

// ===== PERFORMANCE OPTIMIZATION =====
// Debounce function for scroll and resize events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Apply debounce to scroll events
const debouncedScroll = debounce(() => {
    // Your scroll handling code
}, 10);

window.addEventListener('scroll', debouncedScroll);

console.log('🛍️ Deepashree Mens website loaded successfully!');

