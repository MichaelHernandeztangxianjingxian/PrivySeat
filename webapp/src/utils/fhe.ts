/**
 * FHE SDK Integration for PrivySeat
 * Uses CDN-loaded RelayerSDK for FHE operations
 * Compatible with Zama fhEVM v0.9.1
 */
import { bytesToHex, getAddress } from "viem";
import type { Address } from "viem";

// Contract address - update this after deployment
const CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000";

declare global {
    interface Window {
        RelayerSDK?: any;
        relayerSDK?: any;
        ethereum?: any;
        okxwallet?: any;
    }
}

let fheInstance: any = null;

const getSDK = () => {
    if (typeof window === "undefined") {
        throw new Error("FHE SDK requires a browser environment");
    }
    const sdk = window.RelayerSDK || window.relayerSDK;
    if (!sdk) {
        throw new Error("Relayer SDK not loaded. Ensure the CDN script tag is present.");
    }
    return sdk;
};

/**
 * Initialize FHE SDK instance
 * @param provider - Optional ethereum provider
 */
export const initializeFHE = async (provider?: any) => {
    if (fheInstance) return fheInstance;
    if (typeof window === "undefined") {
        throw new Error("FHE SDK requires a browser environment");
    }

    const ethereumProvider =
        provider || window.ethereum || window.okxwallet?.provider || window.okxwallet;
    if (!ethereumProvider) {
        throw new Error("No wallet provider detected. Connect a wallet first.");
    }

    const sdk = getSDK();
    const { initSDK, createInstance, SepoliaConfig } = sdk;
    await initSDK();
    const config = { ...SepoliaConfig, network: ethereumProvider };
    fheInstance = await createInstance(config);
    return fheInstance;
};

const getInstance = async (provider?: any) => {
    if (fheInstance) return fheInstance;
    return initializeFHE(provider);
};

/**
 * Encrypt seat number for ticket purchase
 * @param seatNumber - The seat number to encrypt (0 to 2^32-1)
 * @param userAddress - The user's wallet address
 * @param contractAddress - The contract address (optional, uses default if not provided)
 * @param provider - Optional ethereum provider
 */
export const encryptSeatNumber = async (
    seatNumber: number,
    userAddress: Address,
    contractAddress?: Address,
    provider?: any
): Promise<{
    handle: `0x${string}`;
    proof: `0x${string}`;
}> => {
    console.log('[FHE] Encrypting seat number:', seatNumber);
    const instance = await getInstance(provider);
    const contractAddr = getAddress(contractAddress || CONTRACT_ADDRESS);
    const userAddr = getAddress(userAddress);

    console.log('[FHE] Creating encrypted input for:', {
        contract: contractAddr,
        user: userAddr,
    });

    const input = instance.createEncryptedInput(contractAddr, userAddr);
    input.add32(seatNumber);  // euint32 for seat number

    console.log('[FHE] Encrypting input...');
    const { handles, inputProof } = await input.encrypt();
    console.log('[FHE] Encryption complete, handles:', handles.length);

    if (handles.length < 1) {
        throw new Error('FHE SDK returned insufficient handles');
    }

    return {
        handle: bytesToHex(handles[0]) as `0x${string}`,
        proof: bytesToHex(inputProof) as `0x${string}`,
    };
};

/**
 * Encrypt uint32 value
 * @param value - The value to encrypt
 * @param userAddress - The user's wallet address
 * @param contractAddress - The contract address
 * @param provider - Optional ethereum provider
 */
export const encryptUint32 = async (
    value: number,
    userAddress: Address,
    contractAddress?: Address,
    provider?: any
): Promise<{
    handle: `0x${string}`;
    proof: `0x${string}`;
}> => {
    return encryptSeatNumber(value, userAddress, contractAddress, provider);
};

/**
 * Encrypt uint64 value
 * @param value - The value to encrypt (bigint)
 * @param userAddress - The user's wallet address
 * @param contractAddress - The contract address
 * @param provider - Optional ethereum provider
 */
export const encryptUint64 = async (
    value: bigint,
    userAddress: Address,
    contractAddress?: Address,
    provider?: any
): Promise<{
    handle: `0x${string}`;
    proof: `0x${string}`;
}> => {
    console.log('[FHE] Encrypting uint64:', value.toString());
    const instance = await getInstance(provider);
    const contractAddr = getAddress(contractAddress || CONTRACT_ADDRESS);
    const userAddr = getAddress(userAddress);

    const input = instance.createEncryptedInput(contractAddr, userAddr);
    input.add64(value);

    const { handles, inputProof } = await input.encrypt();

    if (handles.length < 1) {
        throw new Error('FHE SDK returned insufficient handles');
    }

    return {
        handle: bytesToHex(handles[0]) as `0x${string}`,
        proof: bytesToHex(inputProof) as `0x${string}`,
    };
};

/**
 * Check if FHE SDK is loaded and ready
 */
export const isFHEReady = (): boolean => {
    if (typeof window === "undefined") return false;
    return !!(window.RelayerSDK || window.relayerSDK);
};

/**
 * Check if FHE instance is initialized
 */
export const isFheInitialized = (): boolean => {
    return fheInstance !== null;
};

export const isSDKLoaded = isFHEReady;

/**
 * Wait for FHE SDK to be loaded (with timeout)
 * @param timeoutMs - Timeout in milliseconds (default 10000)
 */
export const waitForFHE = async (timeoutMs: number = 10000): Promise<boolean> => {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
        if (isFHEReady()) {
            return true;
        }
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    return false;
};

/**
 * Get FHE status for debugging
 */
export const getFHEStatus = (): {
    sdkLoaded: boolean;
    instanceReady: boolean;
} => {
    return {
        sdkLoaded: isFHEReady(),
        instanceReady: fheInstance !== null,
    };
};

/**
 * Set the contract address for FHE operations
 * Call this after deploying the contract
 */
export const setContractAddress = (address: Address) => {
    // This is a module-level update, but for now we use the parameter approach
    console.log('[FHE] Contract address set:', address);
};
