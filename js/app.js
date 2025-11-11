// Global variables
let currentUser = null;

// Login functionality
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Check if user is already logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser && window.location.pathname.endsWith('index.html')) {
        currentUser = JSON.parse(savedUser);
        showDashboardBasedOnRole();
    }
});

async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    const messageDiv = document.getElementById('loginMessage');
    
    try {
        // Simple authentication (for demo purposes)
        if (role === 'municipal') {
            // Check municipal officer credentials
            if (username === 'officer1' && password === 'password123') {
                currentUser = { username, role, name: 'Municipal Officer' };
            } else {
                throw new Error('Invalid municipal officer credentials');
            }
        } else {
            // For user and driver, any credentials work in demo
            currentUser = { 
                username, 
                role, 
                name: role === 'user' ? 'Public User' : 'Driver'
            };
        }
        
        // Save to localStorage
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Redirect to main application
        window.location.href = 'index.html';
        
    } catch (error) {
        messageDiv.innerHTML = `Error: ${error.message}`;
        messageDiv.className = 'message error';
    }
}

function showDashboardBasedOnRole() {
    if (!currentUser) return;
    
    const header = document.querySelector('.header h1');
    if (header) {
        header.innerHTML = `🗑️ Smart Waste Bin - Welcome, ${currentUser.name}`;
    }
    
    // Show/hide tabs based on role
    const navButtons = document.querySelectorAll('.nav button');
    navButtons.forEach(button => {
        const buttonText = button.textContent;
        
        if (currentUser.role === 'user' && !buttonText.includes('User View')) {
            button.style.display = 'none';
        } else if (currentUser.role === 'municipal' && buttonText.includes('Driver View')) {
            button.style.display = 'none';
        } else if (currentUser.role === 'driver' && !buttonText.includes('Driver View')) {
            button.style.display = 'none';
        }
    });
    
    // Show appropriate dashboard
    if (currentUser.role === 'user') {
        showDashboard('user');
    } else if (currentUser.role === 'municipal') {
        showDashboard('municipal');
    } else if (currentUser.role === 'driver') {
        showDashboard('driver');
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// Show specific dashboard
function showDashboard(type) {
    // Hide all dashboards
    document.querySelectorAll('.dashboard').forEach(dash => {
        dash.classList.remove('active');
    });
    
    // Show selected dashboard
    document.getElementById(`${type}-dashboard`).classList.add('active');
    
    // Load data for the dashboard
    if (type === 'user') loadUserBins();
    if (type === 'municipal') loadMunicipalData();
    if (type === 'driver') loadDriverTasks();
}