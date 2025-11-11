// Load driver tasks
async function loadDriverTasks() {
    try {
        console.log('Loading driver tasks...');
        
        // For demo, using driver ID 1 (you can make this dynamic based on logged in driver)
        const driverId = 1;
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
                
                taskDiv.innerHTML = `
                    <div class="bin-id">📋 Task #${task.id}</div>
                    <div class="bin-location">📍 ${task.bin_id} - ${task.location}</div>
                    <div class="bin-status ${statusColor}">${task.bin_status.toUpperCase()}</div>
                    <div class="bin-details">
                        <div>🕒 Assigned: ${new Date(task.assigned_time).toLocaleString()}</div>
                        <div>📏 Bin Fill Level: ${task.bin_status.toUpperCase()}</div>
                    </div>
                    <div style="margin-top: 1rem; display: flex; gap: 10px;">
                        <button class="action-btn success" onclick="updateTask(${task.id}, 'picked')">
                            ✅ Mark as Picked Up
                        </button>
                        <button class="action-btn" onclick="updateTask(${task.id}, 'completed')">
                            🏁 Mark as Completed
                        </button>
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
            alert(`✅ Task marked as ${status}!`);
            loadDriverTasks(); // Refresh the tasks list
        } else {
            alert('❌ Failed to update task status.');
        }
    } catch (error) {
        console.error('Error updating task:', error);
        alert('❌ Error updating task: ' + error.message);
    }
}

// Auto-refresh driver tasks every 20 seconds
setInterval(() => {
    if (document.getElementById('driver-dashboard').classList.contains('active')) {
        loadDriverTasks();
    }
}, 20000);