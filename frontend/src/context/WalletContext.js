/* global BigInt */
import React, { createContext, useState, useEffect, useContext } from "react";
import { ethers } from "ethers";
import { HARDHAT_CHAIN_ID, NETWORK_CONFIG, CONTRACT_ADDRESS } from "../utils/contractConfig";
import ElectionManagerABI from "../utils/ElectionManagerABI.json";

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
    const [account, setAccount] = useState(null);
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [contractAdmin, setContractAdmin] = useState(null);

    const updateAccount = async (accounts) => {
        const isManualDisconnect = localStorage.getItem("manualDisconnect") === "true";
        
        if (accounts && accounts.length > 0 && !isManualDisconnect) {
            const browserProvider = new ethers.BrowserProvider(window.ethereum);
            const browserSigner = await browserProvider.getSigner();

            const connectedAccount = accounts[0];
            setAccount(connectedAccount);
            setProvider(browserProvider);
            setSigner(browserSigner);

            try {
                const contract = new ethers.Contract(CONTRACT_ADDRESS, ElectionManagerABI, browserProvider);
                const actualAdmin = await contract.admin();
                setContractAdmin(actualAdmin);
                setIsAdmin(connectedAccount.toLowerCase() === actualAdmin.toLowerCase());
            } catch (err) {
                console.error("Admin check error:", err);
            }

            const network = await browserProvider.getNetwork();
            if (network.chainId !== BigInt(HARDHAT_CHAIN_ID)) {
                await switchNetwork();
            }
        } else {
            setAccount(null);
            setProvider(null);
            setSigner(null);
            setIsAdmin(false);
            setContractAdmin(null);
        }
    };

    const switchNetwork = async () => {
        try {
            await window.ethereum.request({
                method: "wallet_switchEthereumChain",
                params: [{ chainId: HARDHAT_CHAIN_ID }],
            });
        } catch (error) {
            if (error.code === 4902) {
                await window.ethereum.request({
                    method: "wallet_addEthereumChain",
                    params: [NETWORK_CONFIG],
                });
            }
        }
    };

    useEffect(() => {
        if (window.ethereum) {
            window.ethereum.request({ method: "eth_accounts" }).then(updateAccount);
            window.ethereum.on("accountsChanged", updateAccount);
            window.ethereum.on("chainChanged", () => window.location.reload());

            return () => {
                window.ethereum.removeListener("accountsChanged", updateAccount);
            };
        }
    }, []);

    const connect = async () => {
        if (!window.ethereum) return alert("Install MetaMask!");
        localStorage.setItem("manualDisconnect", "false");
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        await updateAccount(accounts);
    };

    const disconnect = () => {
        localStorage.setItem("manualDisconnect", "true");
        setAccount(null);
        setProvider(provider); // Keep provider if needed, but usually reset
        setProvider(null);
        setSigner(null);
        setIsAdmin(false);
        setContractAdmin(null);
    };

    return (
        <WalletContext.Provider value={{
            account,
            provider,
            signer,
            connect,
            isAdmin,
            disconnect
        }}>
            {children}
        </WalletContext.Provider>
    );
}

export const useWallet = () => useContext(WalletContext);
