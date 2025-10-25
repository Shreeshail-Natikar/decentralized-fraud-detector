# Expected Output Examples

## 1. Running Tests (`npm test`)

```bash
> decentralized-fraud-detector@1.0.0 test
> hardhat test

  Counter
    ✔ Should emit the Increment event when calling the inc() function (419ms)
    ✔ Should increment by the specified amount
    ✔ Should revert when incBy is called with 0
    ✔ Should track multiple increments correctly

  4 passing (449ms)
```

## 2. Compiling Contracts (`npx hardhat compile`)

```bash
Compiled 1 Solidity file successfully
```

## 3. API Server Output (`cd api-server && node server.js`)

```bash
🚀 API Server running on http://localhost:5000
Connect to a real database to replace mock data.
```

API Endpoint: http://localhost:5000/api/dashboard

Example response:
```json
{
  "metrics": {
    "totalTransactions": 150230,
    "highRiskAlerts": 35,
    "frozenAccounts": 8
  },
  "alerts": [
    {
      "id": 1,
      "address": "0x1A2b3c4D5e6F7a8B9c0d1E2f3A4b5C6D7e8F9a0B",
      "score": 0.991,
      "status": "FROZEN",
      "txHash": "0xabc123def456..."
    },
    {
      "id": 2,
      "address": "0x9E8D7C6B5A4F3E2D1C0B9A8F7E6D5C4B3A2C1B0A",
      "score": 0.910,
      "status": "HIGH_RISK",
      "txHash": "0xdef456abc123..."
    }
  ]
}
```

## 4. Test the API (once server is running)

```bash
curl http://localhost:5000/api/dashboard
```

## 5. Deploy to Sepolia (`npm run deploy`)

```bash
🚀 Starting deployment on network: sepolia
🚀 Starting deployment with the Agent/Owner account: 0x...
ETH Balance: 0.1 ETH
==============================================

✅ Token deployed to: 0x...
✅ ControlContract deployed to: 0x...

🛠️  Configuring Token contract...
   -> Token.controlContract set to: 0x...

🛠️  Configuring ControlContract...
   -> ControlContract.agentAddress set to: 0x...

✨ Deployment and Configuration Complete!
📝 .env file updated with new contract addresses.
```

## Quick Commands to See Output

1. **Run tests**: `npm test`
2. **Compile**: `npx hardhat compile`
3. **Start API server**: `cd api-server && node server.js` (then visit http://localhost:5000/api/dashboard)
