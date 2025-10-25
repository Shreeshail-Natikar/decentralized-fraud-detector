const { ethers } = require("hardhat");

async function main() {
    // Get the signers (your deployer/admin wallet)
    const [deployer] = await ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);

    // 1. Deploy the ControlContract (Freeze Logic)
    const ControlContractFactory = await ethers.getContractFactory("ControlContract");
    // Pass the deployer's address as the initialOwner
    const controlContract = await ControlContractFactory.deploy(deployer.address);
    await controlContract.waitForDeployment();
    const controlAddress = await controlContract.getAddress();
    console.log("ControlContract deployed to:", controlAddress);

    // 2. Deploy the Token Contract (ERC20)
    const TokenFactory = await ethers.getContractFactory("MyFraudDetectionToken");
    const tokenContract = await TokenFactory.deploy(
        "FraudToken",    // Token Name
        "FDT",           // Token Symbol
        deployer.address // Initial Owner
    );
    await tokenContract.waitForDeployment();
    const tokenAddress = await tokenContract.getAddress();
    console.log("MyFraudDetectionToken deployed to:", tokenAddress);

    // 3. Link the Contracts
    console.log("Linking Token to Control Contract...");
    const setTx = await tokenContract.setControlContract(controlAddress);
    await setTx.wait();
    console.log("✅ Link successful. Token is now protected by ControlContract.");

    // IMPORTANT: Update your .env file with these addresses
    console.log("\n--- COPY & UPDATE .env ---");
    console.log(`CONTROL_ADDRESS="${controlAddress}"`);
    console.log(`TOKEN_ADDRESS="${tokenAddress}"`);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });