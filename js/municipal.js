// Load data for municipal office
async function loadMunicipalData() {
    try {
        console.log('Loading municipal data...');
        
        // Load alert bins
        const binsResponse = await fetch('http://localhost:3000/api/alert-bins');
        if (!binsResponse.ok) throw new Error('Failed to fetch alert bins');
        
        const alertBins = await binsResponse.json();
        
        const alertSection = document.getElementById('alert-bins');
        alertSection.innerHTML = '<h3>🚨 Bins Needing Attention</h3>';
        
        if (alertBins.length === 0) {
            alertSection.innerHTML += '<div class="no-data">✅ All bins are at normal levels. No attention needed.</div>';
        } else {
            alertBins.forEach(bin => {
                const binDiv = document.createElement('div');
                binDiv.className = `bin-card ${bin.status}`;
                
                const gasAlert = bin.gas_level > 400 ? '<div class="alert-badge gas-alert">HIGH GAS!</div>' : '';
                
                binDiv.innerHTML = `
                    <div class="bin-id">${bin.bin_id} <span class="alert-badge">URGENT!</span> ${gasAlert}</div>
                    <div class="bin-location">📍 ${bin.location}</div>
                    <div class="bin-status status-${bin.status}">${bin.status.toUpperCase()}</div>
                    <div class="bin-details">
                        <div>📏 Distance: ${bin.distance_level} cm</div>
                        <div>💨 Gas Level: ${bin.gas_level}</div>
                        <div>🕒 Last Updated: ${new Date(bin.last_updated).toLocaleString()}</div>
                    </div>
                    <div style="margin-top: 1rem;">
                        <button class="action-btn" onclick="showDriverSelection('${bin.bin_id}')">🚚 Assign Driver</button>
                    </div>
                `;
                alertSection.appendChild(binDiv);
            });
        }
        
        // Load ALL drivers (both available and busy)
       // Load ALL drivers (both available and busy)
const driversResponse = await fetch('http://localhost:3000/api/all-drivers');
        if (!driversResponse.ok) throw new Error('Failed to fetch drivers');
        
        const drivers = await driversResponse.json();
        
        const driversSection = document.getElementById('drivers-list');
        driversSection.innerHTML = '<h3>👨‍💼 All Drivers</h3>';
        
        if (drivers.length === 0) {
            driversSection.innerHTML += '<div class="no-data">No drivers found in the system.</div>';
        } else {
            drivers.forEach(driver => {
    const driverDiv = document.createElement('div');
    driverDiv.className = 'driver-card';
    
    const statusText = driver.status === 'available' ? 
        '<span style="color: green; font-weight: bold;">✅ Available</span>' : 
        '<span style="color: red; font-weight: bold;">❌ Busy</span>';
    
    driverDiv.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
                <strong>${driver.name}</strong>
                <div>📞 ${driver.phone}</div>
            </div>
            ${statusText}
        </div>
    `;
    driversSection.appendChild(driverDiv);
});
        }
        
    } catch (error) {
        console.error('Error loading municipal data:', error);
        document.getElementById('alert-bins').innerHTML = 
            `<div class="no-data" style="color: red;">Error loading data: ${error.message}</div>`;
    }
}

// Show driver selection modal
async function showDriverSelection(binId) {
    try {
        // Get ALL drivers to show who's available
        const response = await fetch('http://localhost:3000/api/all-drivers');
        const drivers = await response.json();
        
        const availableDrivers = drivers.filter(driver => driver.status === 'available');
        
        if (availableDrivers.length === 0) {
            alert('❌ No available drivers at the moment! All drivers are busy.');
            return;
        }
        
        // Show driver selection
        const driverList = availableDrivers.map(driver => 
            `${driver.name} (📞 ${driver.phone})`
        ).join('\n');
        
        if (confirm(`Assign bin ${binId} to available driver?\n\nAvailable Drivers:\n${driverList}`)) {
            // Use first available driver for demo
            assignDriver(binId, availableDrivers[0].id);
        }
    } catch (error) {
        console.error('Error loading drivers:', error);
        alert('Error loading driver information');
    }
}

// Assign driver to bin
async function assignDriver(binId, driverId) {
    try {
        const response = await fetch('http://localhost:3000/api/assign-task', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                bin_id: binId,
                driver_id: driverId
            })
        });
        
        const result = await response.json();
        if (result.success) {
            alert(`✅ Driver assigned successfully to bin ${binId}!`);
            loadMunicipalData(); // Refresh the view
        } else {
            alert('❌ Failed to assign driver. Please try again.');
        }
    } catch (error) {
        console.error('Error assigning driver:', error);
        alert('❌ Error assigning driver: ' + error.message);
    }
}

// Auto-refresh municipal data every 15 seconds
setInterval(() => {
    if (document.getElementById('municipal-dashboard').classList.contains('active')) {
        loadMunicipalData();
    }
}, 15000);