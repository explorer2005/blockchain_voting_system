const hre = require("hardhat");

async function main() {
    const signers = await hre.ethers.getSigners();
    const deployer = signers.length > 1 ? signers[1] : signers[0];
    
    if (!deployer) {
        throw new Error("No deployer account found. Check your private key in .env");
    }

    console.log("🚀 Deploying with Admin Account:", deployer.address);

    const ElectionManager = await hre.ethers.getContractFactory("ElectionManager", deployer);

    const contract = await ElectionManager.deploy();
    await contract.deployed();

    console.log("✅ ElectionManager deployed at:", contract.address);
    console.log("👑 Admin address confirmed as:", await contract.admin());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});