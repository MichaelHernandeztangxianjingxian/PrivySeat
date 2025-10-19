import contractAbi from './contract-abi.json';

export const CONTRACT_ADDRESS = (import.meta.env.VITE_CONTRACT_ADDRESS || '0x702b1FC1EFbb72343D91B96fED930Eb0e7b1c573') as `0x${string}`;

export const CONTRACT_ABI = contractAbi as const;
