// ============================================
// CUSTOMER DASHBOARD
// ============================================

// Check if customer is logged in
const currentCustomer = checkCustomerAuth();

if (currentCustomer) {
    loadCustomerDashboard();
}

function loadCustomerDashboard() {
    // Display customer name
    document.getElementById('customerName').textContent = currentCustomer.name;
    document.getElementById('welcomeName').textContent = currentCustomer.name.split(' ')[0];
    
    // Get all orders
    const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    
    // Filter orders for this customer
    const customerOrders = allOrders.filter(order => 
        order.customerEmail && order.customerEmail.toLowerCase() === currentCustomer.email.toLowerCase()
    );
    
    // Calculate statistics
    const totalOrders = customerOrders.length;
    const pendingOrders = customerOrders.filter(o => o.status === 'pending' || o.status === 'processing').length;
    const completedOrders = customerOrders.filter(o => o.status === 'delivered').length;
    const totalSpent = customerOrders.reduce((sum, order) => sum + order.total, 0);
    
    // Update stats
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('pendingOrders').textContent = pendingOrders;
    document.getElementById('completedOrders').textContent = completedOrders;
    document.getElementById('totalSpent').textContent = '₹' + totalSpent.toLocaleString('en-IN');
    
    // Display orders
    displayOrders(customerOrders);
}

function displayOrders(orders) {
    const container = document.getElementById('ordersContainer');
    
    if (orders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-box-open"></i>
                <h3>No orders yet</h3>
                <p>Start shopping to see your orders here!</p>
                <a href="index.html" class="header-btn" style="margin-top: 1rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none;">
                    <i class="fas fa-shopping-bag"></i> Start Shopping
                </a>
            </div>
        `;
        return;
    }
    
    // Sort orders by date (newest first)
    orders.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    container.innerHTML = orders.map(order => {
        const statusClass = `status-${order.status}`;
        const statusText = order.status.charAt(0).toUpperCase() + order.status.slice(1);
        
        return `
            <div class="order-card">
                <div class="order-header">
                    <div>
                        <div class="order-id">Order #${order.id.substring(0, 12).toUpperCase()}</div>
                        <div class="order-date">${formatDate(order.date)}</div>
                    </div>
                    <div class="order-status ${statusClass}">${statusText}</div>
                </div>
                
                <div class="order-items">
                    <strong>Items:</strong>
                    ${order.items.map(item => `
                        <div class="order-item">
                            <span>${item.name} × ${item.quantity}</span>
                            <span>₹${(item.price * item.quantity).toLocaleString('en-IN')}</span>
                        </div>
                    `).join('')}
                </div>
                
                <div style="margin: 1rem 0; padding: 0.8rem; background: #f9fafb; border-radius: 8px; font-size: 0.9rem;">
                    <div style="margin-bottom: 0.3rem;"><strong>Delivery Address:</strong></div>
                    <div style="color: #6b7280;">${order.customerAddress}</div>
                </div>
                
                <div style="margin: 0.5rem 0; font-size: 0.9rem;">
                    <strong>Payment:</strong> <span style="text-transform: uppercase; color: #667eea;">${order.paymentMethod}</span>
                </div>
                
                <div class="order-total">
                    <span>Total Amount:</span>
                    <span style="color: #667eea;">₹${order.total.toLocaleString('en-IN')}</span>
                </div>
                
                ${getOrderStatusMessage(order.status)}
            </div>
        `;
    }).join('');
}

function getOrderStatusMessage(status) {
    const messages = {
        'pending': '<div style="margin-top: 1rem; padding: 0.8rem; background: #fef3c7; border-radius: 8px; font-size: 0.9rem;"><i class="fas fa-info-circle"></i> Your order has been received and is being processed.</div>',
        'processing': '<div style="margin-top: 1rem; padding: 0.8rem; background: #dbeafe; border-radius: 8px; font-size: 0.9rem;"><i class="fas fa-box"></i> Your order is being prepared for shipment.</div>',
        'shipped': '<div style="margin-top: 1rem; padding: 0.8rem; background: #e0e7ff; border-radius: 8px; font-size: 0.9rem;"><i class="fas fa-shipping-fast"></i> Your order is on the way!</div>',
        'delivered': '<div style="margin-top: 1rem; padding: 0.8rem; background: #d1fae5; border-radius: 8px; font-size: 0.9rem;"><i class="fas fa-check-circle"></i> Order delivered successfully. Thank you for shopping with us!</div>',
        'cancelled': '<div style="margin-top: 1rem; padding: 0.8rem; background: #fee2e2; border-radius: 8px; font-size: 0.9rem;"><i class="fas fa-times-circle"></i> This order has been cancelled.</div>'
    };
    
    return messages[status] || '';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

console.log('✅ Customer dashboard loaded');


