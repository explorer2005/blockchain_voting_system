export const CONTRACT_ADDRESS = "0x4486C737B1c7D59001128F77dcf11328A7Bcf8bC";

export const HARDHAT_CHAIN_ID = "0xaa36a7"; // 11155111 in hex (Sepolia)

export const NETWORK_CONFIG = {
    chainId: HARDHAT_CHAIN_ID,
    chainName: "Sepolia Test Network",
    nativeCurrency: {
        name: "Sepolia Ether",
        symbol: "ETH",
        decimals: 18
    },
    rpcUrls: ["https://eth-sepolia.g.alchemy.com/v2/P8xkWtuuW1oRz2uZijbgG"],
    blockExplorerUrls: ["https://sepolia.etherscan.io"]
};
