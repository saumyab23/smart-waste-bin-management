const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files (HTML, CSS, JS)
app.use(express.static('.'));

// Add a root route - redirect to login
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

// MySQL Database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', // Change if needed
    password: 'jiit', // Change if needed
    database: 'waste_management'
});

db.connect((err) => {
    if (err) {
        console.log('Database connection failed: ' + err.message);
        console.log('Please check if MySQL is running and database exists');
    } else {
        console.log('Connected to MySQL Database');
    }
});

// Handle database connection errors
db.on('error', (err) => {
    console.log('Database error: ' + err.message);
});

// Login API
app.post('/api/login', (req, res) => {
    const { username, password, role } = req.body;
    
    console.log('Login attempt:', { username, role });
    
    let query = '';
    let params = [];
    
    if (role === 'municipal') {
        query = 'SELECT * FROM municipal_officers WHERE username = ? AND password = MD5(?)';
        params = [username, password];
    } else {
        // For user and driver, simple demo authentication
        query = 'SELECT * FROM users WHERE username = ? AND password = ? AND role = ?';
        params = [username, password, role];
    }
    
    db.execute(query, params, (err, results) => {
        if (err) {
            console.error('Login error:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (results.length > 0) {
            const user = results[0];
            console.log('Login successful for:', user.username);
            res.json({
                success: true,
                user: {
                    username: user.username,
                    role: role,
                    name: user.name || user.username
                }
            });
        } else {
            console.log('Login failed for:', username);
            res.json({
                success: false,
                message: 'Invalid credentials'
            });
        }
    });
});

// API to receive sensor data from Simulator
app.post('/api/sensor-data', (req, res) => {
    const { bin_id, distance, gas_level } = req.body;
    
    if (!bin_id || distance === undefined || gas_level === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    // Determine bin status based on sensor readings
    let status = 'empty';
    if (distance < 10) {
        status = 'overflow'; // Red alert - bin is full
    } else if (distance < 20) {
        status = 'full'; // Orange/Yellow - bin is getting full
    } else {
        status = 'empty'; // Green - bin is empty
    }

    // Update bin data in database
    const query = 'UPDATE bins SET distance_level = ?, gas_level = ?, status = ?, last_updated = NOW() WHERE bin_id = ?';
    
    db.execute(query, [distance, gas_level, status, bin_id], (err, results) => {
        if (err) {
            console.error('Error updating bin data:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        console.log(`Updated bin ${bin_id}: Distance=${distance}cm, Gas=${gas_level}, Status=${status}`);
        res.json({ 
            success: true, 
            message: 'Sensor data updated successfully',
            bin_status: status
        });
    });
});

// API to get all bins data for user view
app.get('/api/bins', (req, res) => {
    const query = 'SELECT * FROM bins ORDER BY bin_id';
    
    db.execute(query, (err, results) => {
        if (err) {
            console.error('Error fetching bins:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
});

// API to get bins that need attention (for municipal officer)
app.get('/api/alert-bins', (req, res) => {
    const query = 'SELECT * FROM bins WHERE status IN ("full", "overflow") ORDER BY last_updated DESC';
    
    db.execute(query, (err, results) => {
        if (err) {
            console.error('Error fetching alert bins:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
});

// API to get available drivers
app.get('/api/drivers', (req, res) => {
    const query = 'SELECT * FROM drivers WHERE status = "available"';
    
    db.execute(query, (err, results) => {
        if (err) {
            console.error('Error fetching drivers:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
});

// API to assign task to driver
app.post('/api/assign-task', (req, res) => {
    const { bin_id, driver_id } = req.body;
    
    const query = 'INSERT INTO tasks (bin_id, driver_id, assigned_by, status) VALUES (?, ?, 1, "assigned")';
    
    db.execute(query, [bin_id, driver_id], (err, results) => {
        if (err) {
            console.error('Error assigning task:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        // Update driver status to busy
        db.execute('UPDATE drivers SET status = "busy" WHERE id = ?', [driver_id]);
        
        res.json({ success: true, message: 'Task assigned successfully' });
    });
});

// API to get driver tasks
app.get('/api/driver-tasks/:driver_id', (req, res) => {
    const driver_id = req.params.driver_id;
    
    const query = `
        SELECT t.*, b.location, b.status as bin_status 
        FROM tasks t 
        JOIN bins b ON t.bin_id = b.bin_id 
        WHERE t.driver_id = ? AND t.status = 'assigned'
    `;
    
    db.execute(query, [driver_id], (err, results) => {
        if (err) {
            console.error('Error fetching driver tasks:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
});

// API to update task status (picked/not picked)
app.post('/api/update-task', (req, res) => {
    const { task_id, status } = req.body;
    
    const query = 'UPDATE tasks SET status = ?, completed_time = NOW() WHERE id = ?';
    
    db.execute(query, [status, task_id], (err, results) => {
        if (err) {
            console.error('Error updating task:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        // Update driver status back to available
        db.execute('UPDATE drivers SET status = "available" WHERE id IN (SELECT driver_id FROM tasks WHERE id = ?)', [task_id]);
        
        res.json({ success: true, message: 'Task status updated successfully' });
    });
});

// API to get all drivers (for municipal view)
app.get('/api/all-drivers', (req, res) => {
    const query = 'SELECT * FROM drivers ORDER BY status, name';
    
    db.execute(query, (err, results) => {
        if (err) {
            console.error('Error fetching all drivers:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
});

// API to get tasks for municipal view
app.get('/api/all-tasks', (req, res) => {
    const query = `
        SELECT t.*, b.location, d.name as driver_name 
        FROM tasks t 
        JOIN bins b ON t.bin_id = b.bin_id 
        JOIN drivers d ON t.driver_id = d.id 
        ORDER BY t.assigned_time DESC
    `;
    
    db.execute(query, (err, results) => {
        if (err) {
            console.error('Error fetching all tasks:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
});

// Serve main application
app.get('/app', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Login page: http://localhost:${PORT}/login.html`);
    console.log(`Main app: http://localhost:${PORT}/app`);
});