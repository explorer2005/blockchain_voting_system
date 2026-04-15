const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });
const { ethers } = require("ethers");

// Load the ABI for the new ElectionManager contract
const abi = require("../ElectionManagerABI.json");

// Establish connection to local hardhat node
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL || "http://127.0.0.1:8545");

// Signer for backend-initiated transactions
const privateKey = process.env.PRIVATE_KEY || "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const wallet = new ethers.Wallet(privateKey, provider);

let _contract = null;

/**
 * Returns a singleton instance of the contract.
 */
function getContract() {
    const address = process.env.CONTRACT_ADDRESS;
    if (!address) {
        throw new Error("CONTRACT_ADDRESS not found in .env. Please deploy the contract and update .env.");
    }

    if (!_contract) {
        _contract = new ethers.Contract(address, abi, wallet);
    }
    return _contract;
}

module.exports = { provider, wallet, getContract };
