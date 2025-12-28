// ============================================
// CUSTOMER AUTHENTICATION SYSTEM
// ============================================

// Switch between login and register tabs
function switchTab(tab) {
    // Update tabs
    document.querySelectorAll('.login-tab').forEach(t => t.classList.remove('active'));
    event.target.closest('.login-tab').classList.add('active');
    
    // Update forms
    document.querySelectorAll('.form-section').forEach(f => f.classList.remove('active'));
    if (tab === 'login') {
        document.getElementById('loginForm').classList.add('active');
    } else {
        document.getElementById('registerForm').classList.add('active');
    }
    
    // Clear messages
    hideMessages();
}

// Handle customer registration
function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim().toLowerCase();
    const phone = document.getElementById('registerPhone').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    
    // Validation
    if (password !== confirmPassword) {
        showError('Passwords do not match!');
        return;
    }
    
    if (password.length < 6) {
        showError('Password must be at least 6 characters long!');
        return;
    }
    
    // Check if customer already exists
    const customers = JSON.parse(localStorage.getItem('customers') || '[]');
    if (customers.find(c => c.email === email)) {
        showError('An account with this email already exists!');
        return;
    }
    
    // Create new customer
    const newCustomer = {
        id: 'CUST' + Date.now(),
        name: name,
        email: email,
        phone: phone,
        password: btoa(password), // Simple encoding (NOT secure for production!)
        createdAt: new Date().toISOString(),
        orders: []
    };
    
    customers.push(newCustomer);
    localStorage.setItem('customers', JSON.stringify(customers));
    
    // Show success and switch to login
    showSuccess('Account created successfully! Please login.');
    setTimeout(() => {
        document.querySelector('.login-tab').click();
        document.getElementById('loginEmail').value = email;
    }, 1500);
}

// Handle customer login
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;
    
    // Get all customers
    const customers = JSON.parse(localStorage.getItem('customers') || '[]');
    const customer = customers.find(c => c.email === email);
    
    if (!customer) {
        showError('No account found with this email!');
        return;
    }
    
    // Check password
    if (atob(customer.password) !== password) {
        showError('Incorrect password!');
        return;
    }
    
    // Login successful
    const loginSession = {
        customerId: customer.id,
        email: customer.email,
        name: customer.name,
        loginTime: new Date().toISOString()
    };
    
    localStorage.setItem('customerSession', JSON.stringify(loginSession));
    
    showSuccess('Login successful! Redirecting...');
    setTimeout(() => {
        // Check if there's a return URL (coming from shopping)
        const returnUrl = sessionStorage.getItem('returnUrl');
        if (returnUrl) {
            sessionStorage.removeItem('returnUrl');
            window.location.href = returnUrl;
        } else {
            window.location.href = 'customer-dashboard.html';
        }
    }, 1000);
}

// Show error message
function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    const successDiv = document.getElementById('successMessage');
    successDiv.style.display = 'none';
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

// Show success message
function showSuccess(message) {
    const errorDiv = document.getElementById('errorMessage');
    const successDiv = document.getElementById('successMessage');
    errorDiv.style.display = 'none';
    successDiv.textContent = message;
    successDiv.style.display = 'block';
}

// Hide all messages
function hideMessages() {
    document.getElementById('errorMessage').style.display = 'none';
    document.getElementById('successMessage').style.display = 'none';
}

// Check if customer is logged in (for dashboard)
function checkCustomerAuth() {
    const session = localStorage.getItem('customerSession');
    if (!session) {
        window.location.href = 'customer-login.html';
        return null;
    }
    return JSON.parse(session);
}

// Logout customer
function logoutCustomer() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear the session
        localStorage.removeItem('customerSession');
        
        // Clear the current cart from memory (will reload guest cart on main page)
        if (typeof cart !== 'undefined') {
            cart = [];
            if (typeof updateCart === 'function') {
                updateCart();
            }
        }
        
        // Redirect to login page
        window.location.href = 'customer-login.html';
    }
}

console.log('✅ Customer authentication system loaded');

