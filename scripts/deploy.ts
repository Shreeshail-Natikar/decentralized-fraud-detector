// scripts/deploy.ts

// 1. Import necessary modules using CommonJS 'require'
const fs = require('fs');

// The main function must accept the Hardhat Runtime Environment (hre).
// We explicitly set the type of 'hre' to 'any' to resolve the TypeScript warning (ts(7006)).
const deploy = async (hre: any) => {
  // Destructure 'ethers' and 'network' from the Hardhat Runtime Environment
  const { ethers, network } = hre;
  
  // Use 'ethers' directly
  const [deployer] = await ethers.getSigners();
  console.log(`\n==============================================`);
  console.log(`🚀 Starting deployment on network: ${network.name}`);
  console.log(`🚀 Starting deployment with the Agent/Owner account: ${deployer.address}`);
  // Use ethers.provider.getBalance and ethers.formatEther
  console.log(`ETH Balance: ${ethers.formatEther(await ethers.provider.getBalance(deployer.address))} ETH`);
  console.log(`==============================================\n`);


  // --- 1. Deploy the Token Contract ---
  const TokenFactory = await ethers.getContractFactory("Token");
  const token = await TokenFactory.deploy();
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();
  
  console.log(`✅ Token deployed to: ${tokenAddress}`);


  // --- 2. Deploy the Control Contract ---
  const ControlFactory = await ethers.getContractFactory("ControlContract");
  const control = await ControlFactory.deploy(tokenAddress);
  await control.waitForDeployment();
  const controlAddress = await control.getAddress();
  
  console.log(`✅ ControlContract deployed to: ${controlAddress}`);


  // --- 3. Post-Deployment Configuration ---
  
  // A. Set the ControlContract address in the Token contract
  console.log(`\n🛠️  Configuring Token contract...`);
  const setControlTx = await token.setControlContract(controlAddress);
  await setControlTx.wait();
  console.log(`   -> Token.controlContract set to: ${controlAddress}`);


  // B. Set the Agent address in the ControlContract
  const agentAddress = process.env.AGENT_ADDRESS; 
  if (!agentAddress) {
      throw new Error("AGENT_ADDRESS not found in .env. Cannot set agent.");
  }

  console.log(`🛠️  Configuring ControlContract...`);
  const setAgentTx = await control.setAgentAddress(agentAddress);
  await setAgentTx.wait();
  console.log(`   -> ControlContract.agentAddress set to: ${agentAddress}`);


  // --- 4. Update the .env file ---
  const envPath = "./agent-backend/.env"; 
  let envContent = fs.readFileSync(envPath, 'utf-8');
  
  // Replace the placeholders with the actual deployed addresses
  envContent = envContent.replace(
      /TOKEN_ADDRESS="0xPLACEHOLDER_TOKEN_ADDRESS"/, 
      `TOKEN_ADDRESS="${tokenAddress}"`
  );
  envContent = envContent.replace(
      /CONTROL_ADDRESS="0xPLACEHOLDER_CONTROL_ADDRESS"/, 
      `CONTROL_ADDRESS="${controlAddress}"`
  );
  
  fs.writeFileSync(envPath, envContent);
  
  console.log(`\n✨ Deployment and Configuration Complete!`);
  console.log(`📝 .env file updated with new contract addresses.`);
}

// Use CommonJS 'module.exports' instead of 'export default'
module.exports = deploy;