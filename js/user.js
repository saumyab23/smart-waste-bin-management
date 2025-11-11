// Load bins for user view
async function loadUserBins() {
    try {
        console.log('Loading bins for user view...');
        const response = await fetch('http://localhost:3000/api/bins');
        
        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }
        
        const bins = await response.json();
        console.log('Bins loaded:', bins.length);
        
        const binsGrid = document.getElementById('user-bins');
        binsGrid.innerHTML = '';
        
        if (bins.length === 0) {
            binsGrid.innerHTML = '<div class="no-data">No bins found in the system.</div>';
            return;
        }
        
        bins.forEach(bin => {
            const binCard = document.createElement('div');
            binCard.className = `bin-card ${bin.status}`;
            
            // Determine status display text and color
            let statusText = bin.status.toUpperCase();
            let statusClass = `status-${bin.status}`;
            
            // Add gas alert if gas level is high
            const gasAlert = bin.gas_level > 400 ? '<div class="alert-badge gas-alert">GAS ALERT!</div>' : '';
            
            binCard.innerHTML = `
                <div class="bin-id">${bin.bin_id} ${gasAlert}</div>
                <div class="bin-location">📍 ${bin.location}</div>
                <div class="bin-status ${statusClass}">${statusText}</div>
                <div class="bin-details">
                    <div>📏 Distance: ${bin.distance_level} cm</div>
                    <div>💨 Gas Level: ${bin.gas_level}</div>
                    <div>🕒 Last Updated: ${new Date(bin.last_updated).toLocaleString()}</div>
                </div>
            `;
            
            binsGrid.appendChild(binCard);
        });
        
    } catch (error) {
        console.error('Error loading bins:', error);
        document.getElementById('user-bins').innerHTML = 
            `<div class="no-data" style="color: red;">Error loading bins: ${error.message}</div>`;
    }
}

// Auto-refresh bins every 10 seconds
setInterval(() => {
    if (document.getElementById('user-dashboard').classList.contains('active')) {
        loadUserBins();
    }
}, 10000);