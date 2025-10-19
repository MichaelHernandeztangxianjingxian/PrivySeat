/**
 * ✅ FHE SDK Integration - LAZY LOADED for performance
 * - SDK is imported dynamically only when needed
 * - This prevents slow page loads
 */
import { getAddress, hexlify } from 'ethers';

let fheInstance: any = null;
let initPromise: Promise<any> | null = null;

/**
 * Initialize FHE SDK instance with Promise caching
 * Uses dynamic import to avoid loading WASM on page load
 */
export async function initializeFHE(): Promise<any> {
  if (fheInstance) {
    console.log("FHE already initialized, returning cached instance");
    return fheInstance;
  }
  if (initPromise) {
    console.log("FHE initialization in progress, waiting...");
    return initPromise;
  }

  console.log("Starting FHE SDK initialization (dynamic import)...");
  initPromise = (async () => {
    // Dynamic import - only load when needed!
    console.log("Importing FHE SDK...");
    const { createInstance, initSDK, SepoliaConfig } = await import('@zama-fhe/relayer-sdk/bundle');

    console.log("Initializing FHE SDK...");
    await initSDK();

    console.log("Creating FHE instance...");
    fheInstance = await createInstance(SepoliaConfig);

    console.log("FHE initialized successfully!");
    return fheInstance;
  })();

  return await initPromise;
}

/**
 * Encrypt seat number only (simplified for performance)
 * Uses cached FHE instance for speed
 */
export async function encryptSeatNumber(
  seatNumber: number,
  contractAddress: string,
  userAddress: string
): Promise<{
  handle: string;
  proof: string;
}> {
  console.log("=== Starting Encryption ===");
  console.log("Seat Number:", seatNumber);
  console.log("Contract:", contractAddress);
  console.log("User:", userAddress);

  // Use cached FHE instance for better performance
  const fhe = await initializeFHE();

  console.log("Creating encrypted input...");
  const input = await fhe.createEncryptedInput(
    getAddress(contractAddress),
    getAddress(userAddress)
  );

  input.add32(seatNumber);

  console.log("Encrypting...");
  const { handles, inputProof } = await input.encrypt();

  const proofHex = hexlify(inputProof);
  console.log("=== Encryption Complete ===");
  console.log("Handle:", hexlify(handles[0]));
  console.log("Proof (first 100):", proofHex.substring(0, 100));

  return {
    handle: hexlify(handles[0]),
    proof: proofHex,
  };
}

/**
 * Encrypt single uint32 value
 */
export async function encryptUint32(
  value: number,
  contractAddress: string,
  userAddress: string
): Promise<{ handle: string; proof: string }> {
  const fhe = await initializeFHE();
  const input = await fhe.createEncryptedInput(
    getAddress(contractAddress),
    getAddress(userAddress)
  );

  input.add32(value);
  const { handles, inputProof } = await input.encrypt();

  return {
    handle: hexlify(handles[0]),
    proof: hexlify(inputProof),
  };
}

/**
 * Encrypt uint64 value
 */
export async function encryptUint64(
  value: bigint,
  contractAddress: string,
  userAddress: string
): Promise<{ handle: string; proof: string }> {
  const fhe = await initializeFHE();
  const input = await fhe.createEncryptedInput(
    getAddress(contractAddress),
    getAddress(userAddress)
  );

  input.add64(value);
  const { handles, inputProof } = await input.encrypt();

  return {
    handle: hexlify(handles[0]),
    proof: hexlify(inputProof),
  };
}

/**
 * Decrypt encrypted value from contract
 */
export async function decryptValue(
  handle: Uint8Array,
  contractAddress: string,
  userAddress: string
): Promise<bigint> {
  const fhe = await initializeFHE();
  return await fhe.decrypt(contractAddress, handle);
}
