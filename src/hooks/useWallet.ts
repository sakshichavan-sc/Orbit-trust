/**
 * WALLET CONNECTION HOOK
 * ======================
 * 
 * This hook manages the connection to MetaMask wallet.
 * 
 * WHAT IS METAMASK?
 * - A browser extension that acts as a crypto wallet
 * - Stores your private keys securely
 * - Signs transactions and messages
 * - Injects "window.ethereum" into web pages
 * 
 * HOW WALLET CONNECTION WORKS:
 * 1. Check if MetaMask is installed (window.ethereum exists)
 * 2. Request account access (eth_requestAccounts)
 * 3. User approves in MetaMask popup
 * 4. We receive their wallet address
 * 5. We can now sign messages and send transactions
 * 
 * IMPORTANT CONCEPTS:
 * - Provider: Connection to the blockchain (read data)
 * - Signer: Wallet that can sign transactions (write data)
 * - Address: Your public identifier (like an email for crypto)
 */

import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { NETWORK_CONFIG } from '@/lib/contracts';

// Types for window.ethereum (MetaMask injects this)
declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, callback: (...args: unknown[]) => void) => void;
      removeListener: (event: string, callback: (...args: unknown[]) => void) => void;
    };
  }
}

interface WalletState {
  // Connection state
  isConnected: boolean;
  isConnecting: boolean;
  
  // User data
  address: string | null;
  shortAddress: string | null;  // "0x1234...5678"
  balance: string | null;       // MATIC balance
  
  // Network state
  isCorrectNetwork: boolean;
  chainId: number | null;
  
  // Ethers objects
  provider: ethers.BrowserProvider | null;
  signer: ethers.Signer | null;
  
  // Error handling
  error: string | null;
}

interface UseWalletReturn extends WalletState {
  connect: () => Promise<void>;
  disconnect: () => void;
  switchNetwork: () => Promise<void>;
}

/**
 * Custom hook for wallet connection
 * 
 * USAGE:
 * const { connect, address, isConnected, signer } = useWallet();
 * 
 * // Connect wallet
 * await connect();
 * 
 * // Sign a message
 * const signature = await signer.signMessage("Hello");
 * 
 * // Send a transaction
 * const contract = new ethers.Contract(address, abi, signer);
 * await contract.someFunction();
 */
export function useWallet(): UseWalletReturn {
  const [state, setState] = useState<WalletState>({
    isConnected: false,
    isConnecting: false,
    address: null,
    shortAddress: null,
    balance: null,
    isCorrectNetwork: false,
    chainId: null,
    provider: null,
    signer: null,
    error: null,
  });

  /**
   * Check if MetaMask is installed
   */
  const isMetaMaskInstalled = useCallback((): boolean => {
    return typeof window.ethereum !== 'undefined' && window.ethereum.isMetaMask === true;
  }, []);

  /**
   * Shorten address for display
   * "0x1234567890abcdef" -> "0x1234...cdef"
   */
  const shortenAddress = (address: string): string => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  /**
   * Get current network chain ID
   */
  const getChainId = useCallback(async (): Promise<number | null> => {
    if (!window.ethereum) return null;
    try {
      const chainIdHex = await window.ethereum.request({ method: 'eth_chainId' }) as string;
      return parseInt(chainIdHex, 16);
    } catch {
      return null;
    }
  }, []);

  /**
   * Update wallet state with current account info
   */
  const updateWalletState = useCallback(async (address: string) => {
    if (!window.ethereum) return;
    
    try {
      // Create ethers provider and signer
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      // Get balance
      const balanceWei = await provider.getBalance(address);
      const balanceEth = ethers.formatEther(balanceWei);
      
      // Get chain ID
      const chainId = await getChainId();
      const isCorrectNetwork = chainId === NETWORK_CONFIG.chainId;
      
      setState({
        isConnected: true,
        isConnecting: false,
        address,
        shortAddress: shortenAddress(address),
        balance: parseFloat(balanceEth).toFixed(4),
        isCorrectNetwork,
        chainId,
        provider,
        signer,
        error: null,
      });
    } catch (error) {
      console.error('Error updating wallet state:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to get wallet info',
      }));
    }
  }, [getChainId]);

  /**
   * Connect wallet
   * 
   * STEP BY STEP:
   * 1. Check MetaMask is installed
   * 2. Request accounts (triggers MetaMask popup)
   * 3. User approves connection
   * 4. We receive their address
   * 5. Update state with wallet info
   */
  const connect = useCallback(async () => {
    if (!isMetaMaskInstalled()) {
      setState(prev => ({
        ...prev,
        error: 'MetaMask is not installed. Please install it from metamask.io',
      }));
      return;
    }

    setState(prev => ({ ...prev, isConnecting: true, error: null }));

    try {
      // Request account access
      const accounts = await window.ethereum!.request({
        method: 'eth_requestAccounts',
      }) as string[];

      if (accounts.length === 0) {
        throw new Error('No accounts found');
      }

      // Update state with first account
      await updateWalletState(accounts[0]);
      
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to connect wallet';
      console.error('Wallet connection error:', error);
      setState(prev => ({
        ...prev,
        isConnecting: false,
        error: errorMessage,
      }));
    }
  }, [isMetaMaskInstalled, updateWalletState]);

  /**
   * Disconnect wallet (just clears local state)
   */
  const disconnect = useCallback(() => {
    setState({
      isConnected: false,
      isConnecting: false,
      address: null,
      shortAddress: null,
      balance: null,
      isCorrectNetwork: false,
      chainId: null,
      provider: null,
      signer: null,
      error: null,
    });
  }, []);

  /**
   * Switch to Polygon Amoy network
   * 
   * If the network isn't added to MetaMask, we add it.
   * Then we switch to it.
   */
  const switchNetwork = useCallback(async () => {
    if (!window.ethereum) return;

    try {
      // Try to switch to the network
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: NETWORK_CONFIG.chainIdHex }],
      });
    } catch (switchError: unknown) {
      // If network doesn't exist, add it
      const error = switchError as { code?: number };
      if (error.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: NETWORK_CONFIG.chainIdHex,
                chainName: NETWORK_CONFIG.chainName,
                rpcUrls: [NETWORK_CONFIG.rpcUrl],
                blockExplorerUrls: [NETWORK_CONFIG.blockExplorer],
                nativeCurrency: NETWORK_CONFIG.nativeCurrency,
              },
            ],
          });
        } catch (addError) {
          console.error('Error adding network:', addError);
          setState(prev => ({
            ...prev,
            error: 'Failed to add Polygon Amoy network',
          }));
        }
      } else {
        console.error('Error switching network:', switchError);
      }
    }
  }, []);

  /**
   * Listen for account and network changes
   */
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = async (accounts: unknown) => {
      const accountList = accounts as string[];
      if (accountList.length === 0) {
        disconnect();
      } else {
        await updateWalletState(accountList[0]);
      }
    };

    const handleChainChanged = async () => {
      // Refresh state on network change
      if (state.address) {
        await updateWalletState(state.address);
      }
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum?.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum?.removeListener('chainChanged', handleChainChanged);
    };
  }, [state.address, disconnect, updateWalletState]);

  /**
   * Check for existing connection on mount
   */
  useEffect(() => {
    const checkConnection = async () => {
      if (!window.ethereum) return;
      
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_accounts',
        }) as string[];
        
        if (accounts.length > 0) {
          await updateWalletState(accounts[0]);
        }
      } catch (error) {
        console.error('Error checking connection:', error);
      }
    };

    checkConnection();
  }, [updateWalletState]);

  return {
    ...state,
    connect,
    disconnect,
    switchNetwork,
  };
}
