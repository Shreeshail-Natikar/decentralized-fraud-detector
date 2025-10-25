const express = require('express');
const cors = require('cors');

// This port should be different from your React dev server and AirPlay (which uses 5000)
const PORT = 3001; 
const app = express();

app.use(cors());
app.use(express.json());

// Placeholder for fetching data from a database (or mock data)
const mockDB = {
    metrics: {
        totalTransactions: 150230,
        highRiskAlerts: 35,
        frozenAccounts: 8
    },
    alerts: [
        { id: 1, address: '0x1A2b3c4D5e6F7a8B9c0d1E2f3A4b5C6D7e8F9a0B', score: 0.991, status: 'FROZEN', txHash: '0xabc123def456...' },
        { id: 2, address: '0x9E8D7C6B5A4F3E2D1C0B9A8F7E6D5C4B3A2C1B0A', score: 0.910, status: 'HIGH_RISK', txHash: '0xdef456abc123...' },
        { id: 3, address: '0x3F4E5D6C7B8A9D0E1F2A3B4C5D6E7F8A9B0C1D2E', score: 0.755, status: 'HIGH_RISK', txHash: '0x123abc456def...' },
    ]
};


// API Endpoint: Get Dashboard Metrics and Alerts
app.get('/api/dashboard', (req, res) => {
    // In a real application, you would connect to a database (PostgreSQL/MongoDB) here
    // to fetch data logged by the Python Agent.
    res.json(mockDB);
});

// Endpoint for Admin Override Action
app.post('/api/admin/override', (req, res) => {
    const { address, action } = req.body;
    console.log(`Admin requested action: ${action} for ${address}`);
    
    // In a real application, this would trigger a Python script or service 
    // to send an override transaction to the ControlContract.
    
    // Respond immediately to the frontend
    res.json({ success: true, message: `Action ${action} initiated for ${address}` });
});


app.listen(PORT, () => {
    console.log(`🚀 API Server running on http://localhost:${PORT}`);
    console.log("Connect to a real database to replace mock data.");
});