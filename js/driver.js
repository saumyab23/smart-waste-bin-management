// Get current driver ID based on logged in user
function getDriverId() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Map usernames to driver IDs
    const driverMap = {
        'driver_raj': 1,
        'driver_anita': 2, 
        'driver_suresh': 3
    };
    
    return driverMap[currentUser.username] || 1;
}
// Load driver tasks
async function loadDriverTasks() {
    try {
        console.log('Loading driver tasks...');
        
        // For demo, using driver ID 1 (you can make this dynamic based on logged in driver)
        const driverId = getDriverId();
        const response = await fetch(`http://localhost:3000/api/driver-tasks/${driverId}`);
        
        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }
        
        const tasks = await response.json();
        console.log('Tasks loaded:', tasks.length);
        
        const tasksSection = document.getElementById('driver-tasks');
        tasksSection.innerHTML = '';
        
        if (tasks.length === 0) {
            tasksSection.innerHTML = `
                <div class="no-data">
                    <h3>🎉 No Assigned Tasks</h3>
                    <p>You don't have any pending tasks at the moment.</p>
                    <p>Check back later for new assignments.</p>
                </div>
            `;
        } else {
            tasks.forEach(task => {
                const taskDiv = document.createElement('div');
                taskDiv.className = 'task-card';
                
                const statusColor = task.bin_status === 'overflow' ? 'status-overflow' : 
                                  task.bin_status === 'full' ? 'status-full' : 'status-medium';
                
                const urgencyBadge = task.bin_status === 'overflow' ? '<span class="alert-badge">🚨 URGENT!</span>' : '';
                const gasAlert = task.gas_level > 400 ? '<span class="alert-badge gas-alert">💨 GAS ALERT!</span>' : '';
                
                taskDiv.innerHTML = `
                    <div class="bin-id">📋 Task #${task.id} ${urgencyBadge} ${gasAlert}</div>
                    <div class="bin-location">📍 ${task.bin_id} - ${task.location}</div>
                    <div class="bin-status ${statusColor}">${task.bin_status.toUpperCase()}</div>
                    <div class="bin-details">
                        <div>🕒 Assigned: ${new Date(task.assigned_time).toLocaleString()}</div>
                        <div>📏 Bin Fill Level: ${task.bin_status.toUpperCase()}</div>
                        <div>📍 Location: ${task.location}</div>
                    </div>
                    <div class="task-progress">
                        <h4>Task Progress:</h4>
                        <div style="display: flex; gap: 10px; margin-top: 10px;">
                            <button class="action-btn success" onclick="updateTask(${task.id}, 'picked')">
                                ✅ Mark as Picked Up
                            </button>
                            <button class="action-btn complete" onclick="updateTask(${task.id}, 'completed')">
                                🏁 Mark as Completed
                            </button>
                        </div>
                    </div>
                `;
                tasksSection.appendChild(taskDiv);
            });
        }
    } catch (error) {
        console.error('Error loading driver tasks:', error);
        document.getElementById('driver-tasks').innerHTML = 
            `<div class="no-data" style="color: red;">Error loading tasks: ${error.message}</div>`;
    }
}

// Update task status
async function updateTask(taskId, status) {
    try {
        const action = status === 'picked' ? 'picked up' : 'completed';
        if (!confirm(`Mark this task as ${action}?`)) return;
        
        const response = await fetch('http://localhost:3000/api/update-task', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                task_id: taskId,
                status: status
            })
        });
        
        const result = await response.json();
        if (result.success) {
            alert(`✅ Task marked as ${action}!`);
            
            if (status === 'completed') {
                alert('🎉 Task completed! You are now available for new assignments.');
            }
            
            loadDriverTasks(); // Refresh the tasks list
        } else {
            alert('❌ Failed to update task status.');
        }
    } catch (error) {
        console.error('Error updating task:', error);
        alert('❌ Error updating task: ' + error.message);
    }
}

// Show driver information
function showDriverInfo() {
    const driverInfo = {
        id: 1,
        name: "Raj Kumar",
        phone: "9876543210",
        vehicle: "Waste Collection Truck - DL01AB1234"
    };
    
    alert(`👨‍💼 Driver Information:\n\nName: ${driverInfo.name}\nPhone: ${driverInfo.phone}\nVehicle: ${driverInfo.vehicle}`);
}

// Auto-refresh driver tasks every 20 seconds
setInterval(() => {
    if (document.getElementById('driver-dashboard').classList.contains('active')) {
        loadDriverTasks();
    }
}, 20000);

// Load tasks when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Add driver info button to driver dashboard
    const driverDashboard = document.getElementById('driver-dashboard');
    if (driverDashboard) {
        const existingHeader = driverDashboard.querySelector('h2');
        if (existingHeader) {
            const infoButton = document.createElement('button');
            infoButton.className = 'info-btn';
            infoButton.innerHTML = '👨‍💼 My Info';
            infoButton.onclick = showDriverInfo;
            infoButton.style.marginLeft = '20px';
            existingHeader.appendChild(infoButton);
        }
    }
    
    // Load initial tasks if on driver dashboard
    if (document.getElementById('driver-dashboard').classList.contains('active')) {
        loadDriverTasks();
    }
});