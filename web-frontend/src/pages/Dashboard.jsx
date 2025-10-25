import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ethers } from 'ethers';
// NOTE: For a 'professional' look, you would use a UI library.
// For example, replace <div> with styled components from MUI/Chakra/AntD.

// --- Placeholder Components ---

const MetricCard = ({ title, value, subText, colorClass }) => (
    <div style={{ padding: '20px', backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 4px 8px rgba(0,0,0,0.05)', flexGrow: 1, minWidth: '200px', borderLeft: `5px solid ${colorClass}` }}>
        <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>{title}</p>
        <h2 style={{ margin: '5px 0 0', fontSize: '24px', color: '#333' }}>{value}</h2>
        <p style={{ margin: 0, fontSize: '12px', color: '#999' }}>{subText}</p>
    </div>
);

const AlertRow = ({ alert, onAction }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #eee' }}>
        <div style={{ flex: 3 }}>
            <p style={{ fontWeight: 'bold', margin: 0, color: alert.status === 'FROZEN' ? 'red' : 'orange' }}>
                {alert.status === 'FROZEN' ? 'FROZEN' : 'HIGH RISK'} - {alert.address.substring(0, 10)}...
            </p>
            <p style={{ margin: 0, fontSize: '12px' }}>Score: **{alert.score.toFixed(4)}** | Tx: {alert.txHash.substring(0, 20)}...</p>
        </div>
        <div style={{ flex: 1, textAlign: 'right' }}>
            <button 
                onClick={() => onAction(alert.address, alert.status === 'FROZEN' ? 'UNFREEZE' : 'FREEZE')}
                style={{ background: alert.status === 'FROZEN' ? '#4CAF50' : '#FF9800', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}
            >
                {alert.status === 'FROZEN' ? 'Unfreeze' : 'Freeze Now'}
            </button>
        </div>
    </div>
);

// --- Main Dashboard Component ---

const Dashboard = () => {
    const [metrics, setMetrics] = useState({
        totalTransactions: 0,
        highRiskAlerts: 0,
        frozenAccounts: 0
    });
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(false);

    // --- API Calls (Placeholder) ---
    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            // Replace with your API Gateway endpoint
            const response = await axios.get('/api/dashboard'); 
            
            setMetrics(response.data.metrics);
            setAlerts(response.data.alerts);

        } catch (error) {
            console.error("Error fetching dashboard data:", error);
            // Placeholder Mock Data on error
            setMetrics({
                totalTransactions: 125000,
                highRiskAlerts: 23,
                frozenAccounts: 7
            });
            setAlerts([
                { id: 1, address: '0x1A2b3c4D5e6F7a8B9c0d1E2f3A4b5C6D7e8F9a0B', score: 0.982, status: 'FROZEN', txHash: '0xabc123def456...' },
                { id: 2, address: '0x9E8D7C6B5A4F3E2D1C0B9A8F7E6D5C4B3A2C1B0A', score: 0.910, status: 'HIGH_RISK', txHash: '0xdef456abc123...' },
                { id: 3, address: '0x3F4E5D6C7B8A9D0E1F2A3B4C5D6E7F8A9B0C1D2E', score: 0.755, status: 'HIGH_RISK', txHash: '0x123abc456def...' },
            ]);
        } finally {
            setLoading(false);
        }
    };

    // --- On-Chain Action Handler ---
    const handleAdminAction = async (targetAddress, action) => {
        // This function will use Ethers.js to call the setAccountStatus function
        // on the ControlContract, overriding the agent's action or confirming it.
        try {
            // 1. Setup Provider/Signer (Admin Wallet)
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();

            // 2. Instantiate Control Contract (Use the address from your .env/config)
            const controlContractAddress = "0x..." // REPLACE WITH YOUR DEPLOYED CONTROL CONTRACT ADDRESS
            const controlContractABI = ControlContract_ABI_JSON; // You'd import this ABI
            const controlContract = new ethers.Contract(controlContractAddress, controlContractABI, signer);

            // Determine the status to set
            const statusToSet = action === 'FREEZE'; 

            // 3. Call the setAccountStatus function
            const tx = await controlContract.setAccountStatus(targetAddress, statusToSet);
            await tx.wait();

            alert(`✅ Successfully sent ${action} transaction for ${targetAddress.substring(0, 10)}...`);
            fetchDashboardData(); // Refresh data after action
        } catch (error) {
            console.error(`Error during ${action} action:`, error);
            alert(`❌ Failed to perform ${action} action. Check console for details.`);
        }
    };

    useEffect(() => {
        fetchDashboardData();
        // Set up long-polling or a WebSocket connection here for real-time updates
        const intervalId = setInterval(fetchDashboardData, 15000); 
        return () => clearInterval(intervalId);
    }, []);

    return (
        <div style={{ fontFamily: 'Arial, sans-serif', padding: '30px', backgroundColor: '#f4f7f9', minHeight: '100vh' }}>
            <h1 style={{ color: '#333', borderBottom: '2px solid #ddd', paddingBottom: '10px' }}>Agentic Fraud Detection Dashboard</h1>
            
            {/* 1. Metric Cards */}
            <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                <MetricCard 
                    title="Total Txns (24h)" 
                    value={metrics.totalTransactions.toLocaleString()} 
                    subText="Monitored by Listener" 
                    colorClass="#2196F3" 
                />
                <MetricCard 
                    title="High Risk Alerts (24h)" 
                    value={metrics.highRiskAlerts} 
                    subText={`${((metrics.highRiskAlerts / metrics.totalTransactions) * 100).toFixed(2)}% of total`} 
                    colorClass="#FFC107" 
                />
                <MetricCard 
                    title="Frozen Accounts" 
                    value={metrics.frozenAccounts} 
                    subText="Currently restricted" 
                    colorClass="#F44336" 
                />
            </div>

            {/* 2. Actionable Alerts Table */}
            <div style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 4px 8px rgba(0,0,0,0.05)' }}>
                <h3 style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', margin: '0 0 20px 0', color: '#333' }}>
                    Actionable Alerts & Oversight
                </h3>
                {loading ? (
                    <p>Loading real-time alerts...</p>
                ) : alerts.length > 0 ? (
                    alerts.map(alert => (
                        <AlertRow key={alert.id} alert={alert} onAction={handleAdminAction} />
                    ))
                ) : (
                    <p style={{ color: '#00C853', fontWeight: 'bold' }}>No critical alerts currently active.</p>
                )}
            </div>

            {/* 3. Optional: Graphs/Visualizations would go here */}

        </div>
    );
};

export default Dashboard;
// NOTE: You must also create placeholder files for WalletConnector.jsx and AlertFeed.jsx 
// and update index.js to render the Dashboard component.