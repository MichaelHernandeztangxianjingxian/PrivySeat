import contractAbi from './contract-abi.json';

export const CONTRACT_ADDRESS = (import.meta.env.VITE_CONTRACT_ADDRESS || '0x8e27D9f087F00F08F71efe29dB4e1F3DD99A6976') as `0x${string}`;

export const CONTRACT_ABI = contractAbi as const;
