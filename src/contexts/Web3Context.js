import React, { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';
import IdentityManager from '../contracts/IdentityManager.sol';

const Web3Context = createContext();

export function useWeb3() {
  return useContext(Web3Context);
}

export function Web3Provider({ children }) {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const init = async () => {
      try {
        // Check if MetaMask is installed
        if (typeof window.ethereum === 'undefined') {
          throw new Error('Please install MetaMask to use this application');
        }

        // Request account access
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setAccount(accounts[0]);

        // Create ethers provider
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        setProvider(provider);

        // Get the signer
        const signer = provider.getSigner();

        // Create contract instance (replace with your deployed contract address)
        const contractAddress = process.env.REACT_APP_CONTRACT_ADDRESS;
        const contract = new ethers.Contract(contractAddress, IdentityManager.abi, signer);
        setContract(contract);

        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    init();

    // Listen for account changes
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        setAccount(accounts[0]);
      });
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', (accounts) => {
          setAccount(accounts[0]);
        });
      }
    };
  }, []);

  const value = {
    account,
    provider,
    contract,
    loading,
    error
  };

  return (
    <Web3Context.Provider value={value}>
      {children}
    </Web3Context.Provider>
  );
} 