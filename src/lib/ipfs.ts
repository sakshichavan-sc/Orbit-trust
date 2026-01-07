/**
 * IPFS INTEGRATION
 * ==================
 * 
 * WHAT IS IPFS?
 * - InterPlanetary File System - a decentralized storage network
 * - Files are addressed by their content hash (CID), not location
 * - Content is immutable - same data always has same address
 * - Perfect for storing satellite metadata and telemetry data
 * 
 * WHY USE IPFS FOR ORBIT-ID?
 * - Blockchain storage is expensive (~$1 million per GB on Ethereum)
 * - IPFS is free/cheap for storage
 * - We store the IPFS hash on-chain (just 46 characters)
 * - Full data lives on IPFS, verified by the hash
 * 
 * HOW IT WORKS:
 * 1. We upload JSON data to IPFS
 * 2. IPFS returns a CID (Content Identifier) like "Qm..."
 * 3. We store only the CID on blockchain
 * 4. Anyone can fetch the data using the CID
 * 5. The hash verifies the data hasn't been tampered with
 */

// Using Web3.Storage gateway (free, no API key needed for reading)
// For production, you'd use their API with authentication
const IPFS_GATEWAY = "https://w3s.link/ipfs";
const IPFS_UPLOAD_API = "https://api.web3.storage/upload";

/**
 * Satellite metadata structure
 * This is what we store on IPFS for each satellite
 */
export interface SatelliteMetadata {
  // Basic identification
  noradId: string;            // NORAD catalog number (e.g., "25544" for ISS)
  name: string;               // Human-readable name
  
  // Technical details
  launchDate?: string;        // ISO date of launch
  operator?: string;          // Who operates this satellite
  purpose?: string;           // What it does (communication, observation, etc.)
  orbitType?: string;         // LEO, MEO, GEO, etc.
  
  // Public key info
  publicKeyType: string;      // "ECDSA-secp256k1"
  publicKeyHex: string;       // Hex-encoded public key
  
  // Metadata
  registeredAt: string;       // ISO timestamp
  registeredBy: string;       // Wallet address
  version: string;            // Schema version
}

/**
 * Telemetry data structure
 * This is what we store on IPFS for each telemetry reading
 */
export interface TelemetryData {
  // Satellite reference
  satelliteId: number;        // Token ID from registry
  noradId: string;            // NORAD catalog number
  
  // Position data (example - real satellites would have more)
  timestamp: string;          // ISO timestamp of reading
  position: {
    latitude: number;         // Degrees
    longitude: number;        // Degrees
    altitude: number;         // Kilometers above Earth
  };
  velocity: {
    x: number;                // km/s
    y: number;
    z: number;
  };
  
  // System status
  status: {
    power: number;            // Battery percentage
    temperature: number;      // Celsius
    signalStrength: number;   // dBm
  };
  
  // Metadata
  dataHash?: string;          // keccak256 hash for verification
  signature?: string;         // ECDSA signature
}

/**
 * Upload data to IPFS
 * 
 * HOW THIS WORKS:
 * 1. Convert object to JSON string
 * 2. Create a Blob (binary data container)
 * 3. POST to IPFS pinning service
 * 4. Receive CID (Content Identifier)
 * 
 * NOTE: For demo purposes, we're simulating IPFS upload
 * In production, you'd use Web3.Storage, Pinata, or Infura IPFS
 */
export async function uploadToIPFS(data: object): Promise<string> {
  // Convert data to JSON
  const jsonString = JSON.stringify(data, null, 2);
  
  // For demo: Generate a fake CID based on content hash
  // In production: Actually upload to IPFS
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(jsonString);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  
  // CIDv1 simulation (starts with 'baf' for IPFS v1)
  const simulatedCID = `baf${hashHex.slice(0, 56)}`;
  
  // Store in localStorage for demo purposes
  localStorage.setItem(`ipfs:${simulatedCID}`, jsonString);
  
  console.log('📦 IPFS Upload (simulated):', {
    cid: simulatedCID,
    size: jsonString.length,
    data: data,
  });
  
  return simulatedCID;
}

/**
 * Fetch data from IPFS
 * 
 * HOW THIS WORKS:
 * 1. Use CID to construct gateway URL
 * 2. Fetch the JSON data
 * 3. Parse and return
 */
export async function fetchFromIPFS<T>(cid: string): Promise<T | null> {
  try {
    // First check localStorage (for demo data)
    const localData = localStorage.getItem(`ipfs:${cid}`);
    if (localData) {
      return JSON.parse(localData) as T;
    }
    
    // Otherwise try real IPFS gateway
    const response = await fetch(`${IPFS_GATEWAY}/${cid}`);
    if (!response.ok) {
      throw new Error(`IPFS fetch failed: ${response.status}`);
    }
    
    return await response.json() as T;
  } catch (error) {
    console.error('❌ IPFS Fetch Error:', error);
    return null;
  }
}

/**
 * Create satellite metadata for IPFS upload
 */
export function createSatelliteMetadata(
  noradId: string,
  name: string,
  publicKeyHex: string,
  walletAddress: string,
  extraData?: Partial<SatelliteMetadata>
): SatelliteMetadata {
  return {
    noradId,
    name,
    publicKeyType: "ECDSA-secp256k1",
    publicKeyHex,
    registeredAt: new Date().toISOString(),
    registeredBy: walletAddress,
    version: "1.0.0",
    ...extraData,
  };
}

/**
 * Create telemetry data for IPFS upload
 */
export function createTelemetryData(
  satelliteId: number,
  noradId: string,
  position: TelemetryData['position'],
  velocity: TelemetryData['velocity'],
  status: TelemetryData['status']
): TelemetryData {
  return {
    satelliteId,
    noradId,
    timestamp: new Date().toISOString(),
    position,
    velocity,
    status,
  };
}

/**
 * Get IPFS gateway URL for a CID
 */
export function getIPFSUrl(cid: string): string {
  return `${IPFS_GATEWAY}/${cid}`;
}
