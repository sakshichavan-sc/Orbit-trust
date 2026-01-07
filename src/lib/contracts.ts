/**
 * SMART CONTRACT CONFIGURATION
 * ============================
 * 
 * This file contains the ABI (Application Binary Interface) and addresses
 * for the ORBIT-ID smart contracts.
 * 
 * WHAT IS ABI?
 * - ABI is like a "menu" that tells the frontend what functions the contract has
 * - It includes function names, parameters, and return types
 * - Without ABI, ethers.js wouldn't know how to interact with the contract
 * 
 * HOW TO UPDATE:
 * 1. Deploy contracts to Polygon Amoy
 * 2. Replace CONTRACT_ADDRESSES with your deployed addresses
 * 3. The ABI stays the same unless you modify the contract code
 */

// Contract addresses - DEPLOYED TO POLYGON AMOY
export const CONTRACT_ADDRESSES = {
  SATELLITE_REGISTRY: "0x6a84bFBB4d27015070ed6e82D1A77f4D642BD0Cf",
  TELEMETRY_VERIFIER: "0xDC37522bB18699F4087469cD800dEE47AeC976CA",
};

// Polygon Amoy Testnet configuration
export const NETWORK_CONFIG = {
  chainId: 80002,
  chainIdHex: "0x13882",
  chainName: "Polygon Amoy Testnet",
  rpcUrl: "https://rpc-amoy.polygon.technology",
  blockExplorer: "https://amoy.polygonscan.com",
  nativeCurrency: {
    name: "MATIC",
    symbol: "MATIC",
    decimals: 18,
  },
};

/**
 * SATELLITE REGISTRY ABI
 * 
 * Each entry describes a function:
 * - "function" type means it's callable
 * - "inputs" are the parameters you pass
 * - "outputs" are what the function returns
 * - "view" means it doesn't cost gas (read-only)
 * - "nonpayable" means it changes state (costs gas)
 */
export const SATELLITE_REGISTRY_ABI = [
  // Read functions (free to call)
  {
    name: "satellites",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [
      { name: "noradId", type: "string" },
      { name: "name", type: "string" },
      { name: "owner", type: "address" },
      { name: "publicKey", type: "bytes" },
      { name: "ipfsMetadataHash", type: "string" },
      { name: "registeredAt", type: "uint256" },
      { name: "isActive", type: "bool" },
    ],
  },
  {
    name: "noradToTokenId",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "noradId", type: "string" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "getSatellitesByOwner",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ name: "", type: "uint256[]" }],
  },
  {
    name: "getPublicKey",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [{ name: "", type: "bytes" }],
  },
  {
    name: "totalSatellites",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  
  // Write functions (cost gas)
  {
    name: "registerSatellite",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "noradId", type: "string" },
      { name: "name", type: "string" },
      { name: "publicKey", type: "bytes" },
      { name: "ipfsHash", type: "string" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "revokeSatellite",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "tokenId", type: "uint256" }],
    outputs: [],
  },
  {
    name: "updateMetadata",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "tokenId", type: "uint256" },
      { name: "newIpfsHash", type: "string" },
    ],
    outputs: [],
  },
  
  // Events (used for listening to contract updates)
  {
    name: "SatelliteRegistered",
    type: "event",
    inputs: [
      { name: "tokenId", type: "uint256", indexed: true },
      { name: "noradId", type: "string", indexed: false },
      { name: "name", type: "string", indexed: false },
      { name: "owner", type: "address", indexed: true },
    ],
  },
  {
    name: "SatelliteRevoked",
    type: "event",
    inputs: [
      { name: "tokenId", type: "uint256", indexed: true },
      { name: "owner", type: "address", indexed: true },
    ],
  },
];

/**
 * TELEMETRY VERIFIER ABI
 */
export const TELEMETRY_VERIFIER_ABI = [
  // Read functions
  {
    name: "telemetryRecords",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "recordId", type: "uint256" }],
    outputs: [
      { name: "satelliteId", type: "uint256" },
      { name: "dataHash", type: "bytes32" },
      { name: "ipfsDataHash", type: "string" },
      { name: "timestamp", type: "uint256" },
      { name: "verified", type: "bool" },
      { name: "verifiedBy", type: "address" },
    ],
  },
  {
    name: "getTelemetryBySatellite",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "satelliteId", type: "uint256" }],
    outputs: [{ name: "", type: "uint256[]" }],
  },
  {
    name: "totalRecords",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "recoverSigner",
    type: "function",
    stateMutability: "pure",
    inputs: [
      { name: "dataHash", type: "bytes32" },
      { name: "signature", type: "bytes" },
    ],
    outputs: [{ name: "", type: "address" }],
  },
  
  // Write functions
  {
    name: "submitTelemetry",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "satelliteId", type: "uint256" },
      { name: "dataHash", type: "bytes32" },
      { name: "ipfsHash", type: "string" },
      { name: "signature", type: "bytes" },
    ],
    outputs: [
      { name: "recordId", type: "uint256" },
      { name: "verified", type: "bool" },
    ],
  },
  
  // Events
  {
    name: "TelemetrySubmitted",
    type: "event",
    inputs: [
      { name: "recordId", type: "uint256", indexed: true },
      { name: "satelliteId", type: "uint256", indexed: true },
      { name: "dataHash", type: "bytes32", indexed: false },
      { name: "verified", type: "bool", indexed: false },
    ],
  },
];
