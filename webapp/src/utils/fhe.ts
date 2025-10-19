/**
 * ✅ FHE SDK Integration for Cland estineTicket-Gate
 * - Loaded via UMD script in index.html
 * - Creates global window.relayerSDK object
 * - Bundle exports functions from window.relayerSDK
 */
import { createInstance, initSDK, SepoliaConfig } from '@zama-fhe/relayer-sdk/bundle';
import { getAddress, hexlify } from 'ethers';

let fheInstance: any = null;
let initPromise: Promise<any> | null = null;

/**
 * Initialize FHE SDK instance with Promise caching
 */
export async function initializeFHE(): Promise<any> {
  if (fheInstance) return fheInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    await initSDK();
    fheInstance = await createInstance(SepoliaConfig);
    return fheInstance;
  })();

  return await initPromise;
}

/**
 * Encrypt ticket booking data (all fields with shared proof)
 */
export async function encryptTicketData(
  seatNumber: number,
  tier: number,
  accessLevel: number,
  basePrice: bigint,
  expiry: bigint,
  benefits: number,
  contractAddress: string,
  userAddress: string
): Promise<{
  handles: {
    seat: string;
    tier: string;
    access: string;
    basePrice: string;
    expiry: string;
    benefits: string;
  };
  inputProof: string;
}> {
  const fhe = await initializeFHE();
  const input = await fhe.createEncryptedInput(
    getAddress(contractAddress),
    getAddress(userAddress)
  );

  // Add in contract parameter order
  input.add32(seatNumber);    // handles[0]
  input.add8(tier);           // handles[1]
  input.add8(accessLevel);    // handles[2]
  input.add64(basePrice);     // handles[3]
  input.add64(expiry);        // handles[4]
  input.add16(benefits);      // handles[5]

  const { handles, inputProof } = await input.encrypt();

  return {
    handles: {
      seat: hexlify(handles[0]),
      tier: hexlify(handles[1]),
      access: hexlify(handles[2]),
      basePrice: hexlify(handles[3]),
      expiry: hexlify(handles[4]),
      benefits: hexlify(handles[5]),
    },
    inputProof: hexlify(inputProof),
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
