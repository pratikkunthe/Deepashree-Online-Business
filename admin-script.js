// ============================================
// ADMIN DASHBOARD - DEEPASHREE MENS
// ============================================

// Default admin credentials (In production, use proper authentication)
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

// ===== LOGIN HANDLING =====
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        // Successful login
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('adminDashboard').style.display = 'flex';
        
        // Store login state
        localStorage.setItem('adminLoggedIn', 'true');
        
        // Load dashboard data
        loadDashboardData();
        showNotification('Welcome to Admin Dashboard!', 'success');
    } else {
        showNotification('Invalid credentials! Try admin/admin123', 'error');
    }
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('adminLoggedIn');
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('adminDashboard').style.display = 'none';
        showNotification('Logged out successfully', 'success');
    }
}

// Check if already logged in
window.addEventListener('DOMContentLoaded', () => {
    // Clean up corrupted data on load
    cleanupCorruptedData();
    
    if (localStorage.getItem('adminLoggedIn') === 'true') {
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('adminDashboard').style.display = 'flex';
        loadDashboardData();
    }
});

// ===== DATA CLEANUP =====
function cleanupCorruptedData() {
    try {
        // Check if orders data is valid
        const ordersData = localStorage.getItem('orders');
        if (ordersData) {
            const orders = JSON.parse(ordersData);
            // If it's not an array or has invalid data, clear it
            if (!Array.isArray(orders)) {
                console.warn('Corrupted orders data detected, clearing...');
                localStorage.removeItem('orders');
            }
        }
    } catch (error) {
        console.error('Error checking data integrity:', error);
        localStorage.removeItem('orders');
    }
}

// Function to manually clear all demo data
function clearAllData() {
    if (confirm('Are you sure you want to clear ALL orders and customer data? This cannot be undone!')) {
        localStorage.removeItem('orders');
        localStorage.removeItem('products');
        showNotification('All data cleared successfully', 'success');
        loadDashboardData();
        
        // Reload current section
        const activeSection = document.querySelector('.content-section.active');
        if (activeSection) {
            const sectionName = activeSection.id.replace('Section', '');
            if (sectionName === 'orders') loadOrders();
            if (sectionName === 'customers') loadCustomers();
        }
    }
}

// ===== NAVIGATION =====
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from all nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionName + 'Section').classList.add('active');
    
    // Update page title
    const titles = {
        'dashboard': 'Dashboard',
        'orders': 'Orders Management',
        'products': 'Products Management',
        'customers': 'Customers',
        'analytics': 'Analytics',
        'settings': 'Settings'
    };
    document.getElementById('pageTitle').textContent = titles[sectionName];
    
    // Add active class to clicked nav item
    event.target.closest('.nav-item').classList.add('active');
    
    // Load section-specific data
    if (sectionName === 'orders') {
        loadOrders();
    } else if (sectionName === 'products') {
        loadProducts();
    } else if (sectionName === 'customers') {
        loadCustomers();
    }
}

// ===== DASHBOARD DATA =====
function loadDashboardData() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    
    // Calculate stats - All from actual orders data
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const totalProducts = products.length || 12; // Default 12 products
    const totalCustomers = new Set(orders.map(o => o.customerEmail)).size || 0;
    
    // Update stats - Use actual values, no demo data
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('totalRevenue').textContent = '₹' + totalRevenue.toLocaleString('en-IN');
    document.getElementById('totalProducts').textContent = totalProducts;
    document.getElementById('totalCustomers').textContent = totalCustomers;
    
    // Update orders badge to match actual orders
    const ordersBadgeElement = document.getElementById('ordersBadge');
    if (ordersBadgeElement) {
        if (totalOrders > 0) {
            ordersBadgeElement.textContent = totalOrders;
            ordersBadgeElement.style.display = 'inline-block';
        } else {
            ordersBadgeElement.style.display = 'none';
        }
    }
    
    // Quick stats
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const processingOrders = orders.filter(o => o.status === 'processing').length;
    const completedOrders = orders.filter(o => o.status === 'delivered').length;
    const todayOrders = orders.filter(o => isToday(new Date(o.date))).length;
    
    document.getElementById('pendingOrders').textContent = pendingOrders;
    document.getElementById('processingOrders').textContent = processingOrders;
    document.getElementById('completedOrders').textContent = completedOrders;
    document.getElementById('todayOrders').textContent = todayOrders;
    
    // Load recent orders
    loadRecentOrders();
}

function loadRecentOrders() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const recentOrders = orders.slice(-5).reverse(); // Get last 5 orders
    
    const container = document.getElementById('recentOrdersList');
    
    if (recentOrders.length === 0) {
        container.innerHTML = '<p class="empty-state">No orders yet</p>';
        return;
    }
    
    container.innerHTML = recentOrders.map(order => `
        <div class="order-item" onclick="viewOrderDetails('${order.id}')">
            <div class="order-info">
                <h4>Order #${order.id.substring(0, 8).toUpperCase()}</h4>
                <p>${order.customerName} • ${order.items.length} items</p>
            </div>
            <div class="order-amount">₹${order.total.toLocaleString('en-IN')}</div>
        </div>
    `).join('');
}

// ===== ORDERS MANAGEMENT =====
function loadOrders() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const tbody = document.getElementById('ordersTableBody');
    
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No orders found</td></tr>';
        return;
    }
    
    tbody.innerHTML = orders.map(order => `
        <tr>
            <td><strong>#${order.id.substring(0, 8).toUpperCase()}</strong></td>
            <td>
                <div>${order.customerName}</div>
                <small style="color: var(--light-text)">${order.customerPhone}</small>
            </td>
            <td>${order.items.length} items</td>
            <td><strong>₹${order.total.toLocaleString('en-IN')}</strong></td>
            <td><span class="payment-badge ${order.paymentMethod}">${order.paymentMethod.toUpperCase()}</span></td>
            <td>
                <select onchange="updateOrderStatus('${order.id}', this.value)" class="status-select">
                    <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                    <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                    <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
            </td>
            <td>${formatDate(order.date)}</td>
            <td>
                <button class="action-btn view" onclick="viewOrderDetails('${order.id}')" title="View Details">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="action-btn delete" onclick="deleteOrder('${order.id}')" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function filterOrders() {
    const searchTerm = document.getElementById('orderSearch').value.toLowerCase();
    const statusFilter = document.getElementById('orderStatusFilter').value;
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    
    let filteredOrders = orders;
    
    // Filter by status
    if (statusFilter !== 'all') {
        filteredOrders = filteredOrders.filter(o => o.status === statusFilter);
    }
    
    // Filter by search term
    if (searchTerm) {
        filteredOrders = filteredOrders.filter(o => 
            o.id.toLowerCase().includes(searchTerm) ||
            o.customerName.toLowerCase().includes(searchTerm) ||
            o.customerPhone.includes(searchTerm)
        );
    }
    
    // Update table with filtered orders
    const tbody = document.getElementById('ordersTableBody');
    if (filteredOrders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No orders found</td></tr>';
        return;
    }
    
    tbody.innerHTML = filteredOrders.map(order => `
        <tr>
            <td><strong>#${order.id.substring(0, 8).toUpperCase()}</strong></td>
            <td>
                <div>${order.customerName}</div>
                <small style="color: var(--light-text)">${order.customerPhone}</small>
            </td>
            <td>${order.items.length} items</td>
            <td><strong>₹${order.total.toLocaleString('en-IN')}</strong></td>
            <td><span class="payment-badge ${order.paymentMethod}">${order.paymentMethod.toUpperCase()}</span></td>
            <td><span class="status-badge ${order.status}">${order.status}</span></td>
            <td>${formatDate(order.date)}</td>
            <td>
                <button class="action-btn view" onclick="viewOrderDetails('${order.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="action-btn delete" onclick="deleteOrder('${order.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function updateOrderStatus(orderId, newStatus) {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const orderIndex = orders.findIndex(o => o.id === orderId);
    
    if (orderIndex !== -1) {
        orders[orderIndex].status = newStatus;
        localStorage.setItem('orders', JSON.stringify(orders));
        showNotification('Order status updated successfully', 'success');
        loadDashboardData();
        loadOrders();
    }
}

function viewOrderDetails(orderId) {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const order = orders.find(o => o.id === orderId);
    
    if (!order) return;
    
    const modal = document.getElementById('orderDetailsModal');
    const body = document.getElementById('orderDetailsBody');
    
    body.innerHTML = `
        <div class="order-details">
            <div class="order-header-info">
                <h3>Order #${order.id.substring(0, 8).toUpperCase()}</h3>
                <span class="status-badge ${order.status}">${order.status}</span>
            </div>
            
            <div class="order-section">
                <h4><i class="fas fa-user"></i> Customer Information</h4>
                <p><strong>Name:</strong> ${order.customerName}</p>
                <p><strong>Email:</strong> ${order.customerEmail}</p>
                <p><strong>Phone:</strong> ${order.customerPhone}</p>
                <p><strong>Address:</strong> ${order.customerAddress}</p>
            </div>
            
            <div class="order-section">
                <h4><i class="fas fa-shopping-bag"></i> Order Items</h4>
                ${order.items.map(item => `
                    <div class="order-item-detail">
                        <div>${item.name} (${item.category})</div>
                        <div>₹${item.price.toLocaleString('en-IN')} x ${item.quantity}</div>
                    </div>
                `).join('')}
            </div>
            
            <div class="order-section">
                <h4><i class="fas fa-credit-card"></i> Payment Information</h4>
                <p><strong>Method:</strong> <span class="payment-badge ${order.paymentMethod}">${order.paymentMethod.toUpperCase()}</span></p>
                <p><strong>Total Amount:</strong> <strong style="color: var(--success-color); font-size: 1.5rem">₹${order.total.toLocaleString('en-IN')}</strong></p>
            </div>
            
            <div class="order-section">
                <h4><i class="fas fa-calendar"></i> Order Date</h4>
                <p>${formatDate(order.date)}</p>
            </div>
            
            <div class="modal-actions">
                <button class="btn-secondary" onclick="closeOrderModal()">Close</button>
                <button class="btn-primary" onclick="window.open('https://wa.me/919876543210?text=Hello%20${order.customerName}%2C%20regarding%20your%20order%20%23${order.id.substring(0, 8)}', '_blank')">
                    <i class="fab fa-whatsapp"></i> Contact Customer
                </button>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
}

function closeOrderModal() {
    document.getElementById('orderDetailsModal').classList.remove('active');
}

function deleteOrder(orderId) {
    if (confirm('Are you sure you want to delete this order?')) {
        let orders = JSON.parse(localStorage.getItem('orders') || '[]');
        orders = orders.filter(o => o.id !== orderId);
        localStorage.setItem('orders', JSON.stringify(orders));
        showNotification('Order deleted successfully', 'success');
        loadDashboardData();
        loadOrders();
    }
}

// ===== PRODUCTS MANAGEMENT =====
function loadProducts() {
    // For now, show message about product management
    // In a real app, products would be stored in database
    document.getElementById('productsGrid').innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 3rem;">
            <i class="fas fa-box" style="font-size: 4rem; color: var(--light-text); margin-bottom: 1rem;"></i>
            <h3>Product Management Coming Soon</h3>
            <p style="color: var(--light-text); margin: 1rem 0;">
                Currently, products are managed directly in the HTML file.<br>
                Full product CRUD functionality will be added with backend integration.
            </p>
            <button class="btn-primary" onclick="openAddProductModal()">
                <i class="fas fa-plus"></i> Add Product (Demo)
            </button>
        </div>
    `;
}

function openAddProductModal() {
    document.getElementById('productModal').classList.add('active');
    document.getElementById('productModalTitle').textContent = 'Add Product';
    document.getElementById('productForm').reset();
}

function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
}

document.getElementById('productForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const product = {
        name: document.getElementById('productName').value,
        category: document.getElementById('productCategory').value,
        price: document.getElementById('productPrice').value,
        description: document.getElementById('productDescription').value,
        image: document.getElementById('productImage').value,
        stock: document.getElementById('productStock').value
    };
    
    showNotification('Product feature coming soon! Data: ' + product.name, 'success');
    closeProductModal();
});

// ===== CUSTOMERS MANAGEMENT =====
function loadCustomers() {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const tbody = document.getElementById('customersTableBody');
    
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No customers yet</td></tr>';
        return;
    }
    
    // Group orders by customer
    const customerMap = {};
    orders.forEach(order => {
        if (!customerMap[order.customerEmail]) {
            customerMap[order.customerEmail] = {
                name: order.customerName,
                email: order.customerEmail,
                phone: order.customerPhone,
                orders: [],
                totalSpent: 0,
                lastOrder: order.date
            };
        }
        customerMap[order.customerEmail].orders.push(order);
        customerMap[order.customerEmail].totalSpent += order.total;
        if (new Date(order.date) > new Date(customerMap[order.customerEmail].lastOrder)) {
            customerMap[order.customerEmail].lastOrder = order.date;
        }
    });
    
    const customers = Object.values(customerMap);
    
    tbody.innerHTML = customers.map(customer => `
        <tr>
            <td><strong>${customer.name}</strong></td>
            <td>${customer.email}</td>
            <td>${customer.phone}</td>
            <td>${customer.orders.length}</td>
            <td><strong>₹${customer.totalSpent.toLocaleString('en-IN')}</strong></td>
            <td>${formatDate(customer.lastOrder)}</td>
        </tr>
    `).join('');
}

// ===== UTILITY FUNCTIONS =====
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function isToday(date) {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        box-shadow: 0 8px 24px rgba(0,0,0,0.2);
        z-index: 9999;
        animation: slideInRight 0.3s, fadeOut 0.3s 2.7s;
        font-weight: 600;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Mobile menu toggle
document.getElementById('menuToggle')?.addEventListener('click', function() {
    document.querySelector('.sidebar').classList.toggle('active');
});

// Close modals on outside click
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});

console.log('✅ Admin Dashboard loaded successfully!');

