import { ethers } from "ethers";
import fs from "fs";

const contractAddress = "0x3c1F178956439e31F9FBe80759E88405Ac32bfB2";
const rpcUrl = "https://ethereum-sepolia-rpc.publicnode.com";

const provider = new ethers.JsonRpcProvider(rpcUrl);

// Load ABI
const artifact = JSON.parse(fs.readFileSync("artifacts/contracts/PrivySeatHub.sol/PrivySeatHub.json", "utf8"));
const contract = new ethers.Contract(contractAddress, artifact.abi, provider);

async function checkContractState() {
  try {
    console.log("=== Checking Contract State ===\n");
    
    // Check if contract is paused
    const paused = await contract.paused();
    console.log("Contract Paused:", paused);
    
    // Check module status
    const issuanceEnabled = await contract.issuanceEnabled();
    const transfersEnabled = await contract.transfersEnabled();
    const validationEnabled = await contract.validationEnabled();
    
    console.log("Issuance Enabled:", issuanceEnabled);
    console.log("Transfers Enabled:", transfersEnabled);
    console.log("Validation Enabled:", validationEnabled);
    
    // Check ticket count
    const ticketCount = await contract.ticketCount();
    console.log("\nTotal Tickets Created:", ticketCount.toString());
    
    // Check event stats
    const stats = await contract.getEventStats();
    console.log("\nEvent Statistics:");
    console.log("  Total Tickets:", stats[0].toString());
    console.log("  Validated:", stats[1].toString());
    console.log("  Used:", stats[2].toString());
    
    // Check policy
    const policy = await contract.policy();
    console.log("\nEvent Policy:");
    console.log("  Min Seat Number:", policy.minSeatNumber.toString());
    console.log("  Min Access Level:", policy.minAccessLevel.toString());
    console.log("  Base Price Per Tier:", policy.basePricePerTier.toString());
    console.log("  Max Transfers:", policy.maxTransfers.toString());
    
  } catch (error) {
    console.error("Error:", error.message);
  }
}

checkContractState();
