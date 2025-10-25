# Decentralized Fraud Detector

A decentralized fraud detection system using smart contracts, ML models, and blockchain technology.

## Prerequisites

- Node.js (v20+ recommended)
- Python 3
- npm or yarn

## Installation

```bash
npm install
```

## Quick Start Guide

### Step 1: Run Tests
```bash
npm test
```
Expected output: 4 tests passing ✓

### Step 2: Start the API Server
```bash
cd api-server
node server.js
```
You should see: `🚀 API Server running on http://localhost:3001`

**Keep this terminal window open!**

### Step 3: Open the Dashboard
In a new terminal (go back to the project root), open:
```bash
cd ..
open dashboard.html
```
Or simply run from the project root directory:
```bash
open dashboard.html
```
This opens the fraud detection dashboard in your browser showing real-time metrics and alerts.

### Step 4: (Optional) Start the ML Agent
```bash
npm start
```
This runs the Python agent that monitors blockchain events for fraud detection.

## Usage

### Run Tests
```bash
npm test
```

### Compile Smart Contracts
```bash
npx hardhat compile
```

### Deploy to Sepolia Testnet
```bash
npm run deploy
```

**Note:** Requires a `.env` file in `agent-backend/` directory with:
- `RPC_URL` - Your Sepolia RPC endpoint
- `AGENT_PRIVATE_KEY` - Private key for deployment
- `AGENT_ADDRESS` - Address of the agent
- `TOKEN_ADDRESS` - Token contract address
- `CONTROL_ADDRESS` - Control contract address

### Start the Agent Backend (ML Fraud Detection)
```bash
npm start
```

This runs the Python agent that listens for blockchain events and performs ML-based fraud detection.

## Project Structure

- `contracts/` - Solidity smart contracts
- `test/` - Hardhat tests
- `agent-backend/` - Python ML agent for fraud detection
- `api-server/` - Express.js API server
- `web-frontend/` - React frontend

## Smart Contracts

- **Counter.sol** - Example counter contract for testing

## License

MIT
