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
    console.log('Login form submitted!');
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    const messageDiv = document.getElementById('loginMessage');
    messageDiv.innerHTML = 'Logging in...';
    messageDiv.className = 'message info';
    
    console.log('Sending login request:', { username, role });
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password, role })
        });
        
        const data = await response.json();
        console.log('Login response:', data);
        
        if (data.success) {
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            messageDiv.innerHTML = '✅ Login successful! Redirecting...';
            messageDiv.className = 'message success';
            
            // Redirect to main application
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
            
        } else {
            messageDiv.innerHTML = `❌ Login failed: ${data.message}`;
            messageDiv.className = 'message error';
        }
    } catch (error) {
        console.error('Login error:', error);
        messageDiv.innerHTML = `❌ Network error: ${error.message}`;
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