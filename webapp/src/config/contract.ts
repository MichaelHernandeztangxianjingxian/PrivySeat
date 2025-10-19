import contractAbi from './contract-abi.json';

export const CONTRACT_ADDRESS = (import.meta.env.VITE_CONTRACT_ADDRESS || '0x7Bbff19aD4f282ed4EC32cB1bFAA3f954960151B') as `0x${string}`;

export const CONTRACT_ABI = contractAbi as const;

// Export for convenience
export { CONTRACT_ADDRESS as PRIVYSEAT_HUB_ADDRESS };
export { CONTRACT_ABI as PRIVYSEAT_HUB_ABI };
