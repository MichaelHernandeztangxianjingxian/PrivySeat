import hre from "hardhat";
const { ethers } = hre;

async function main() {
  console.log("Deploying PrivySeatHub modular contract system...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Check account balance
  const balance = await deployer.getBalance();
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  // Deploy the main hub contract (which includes all modules)
  console.log("\nDeploying PrivySeatHub...");
  const PrivySeatHub = await hre.ethers.getContractFactory("PrivySeatHub");
  const hub = await PrivySeatHub.deploy();

  // Wait for deployment
  await hub.waitForDeployment();
  const hubAddress = await hub.getAddress();

  console.log("PrivySeatHub deployed to:", hubAddress);

  // Verify the module integration
  console.log("\n========== Contract Information ==========");

  // Get module info
  const moduleInfo = await hub.getModuleInfo();
  console.log("Version:", moduleInfo.version);
  console.log("Name:", moduleInfo.name);
  console.log("Description:", moduleInfo.description);
  console.log("\nIntegrated Modules:");
  for (let i = 0; i < moduleInfo.moduleList.length; i++) {
    console.log(`  ${i + 1}. ${moduleInfo.moduleList[i]}`);
  }

  // Get contract status
  const status = await hub.getContractStatus();
  console.log("\n========== Contract Status ==========");
  console.log("Is Paused:", status.isPaused);
  console.log("Modules Enabled:");
  console.log("  - Transfers:", status.modules[0]);
  console.log("  - Validation:", status.modules[1]);
  console.log("  - Issuance:", status.modules[2]);
  console.log("\nStatistics:");
  console.log("  - Total Tickets:", status.statistics[0].toString());
  console.log("  - Validated:", status.statistics[1].toString());
  console.log("  - Used:", status.statistics[2].toString());
  console.log("  - Transfers:", status.statistics[3].toString());

  // Check operational status
  const isOperational = await hub.isFullyOperational();
  console.log("\nFully Operational:", isOperational);

  // Get policy configuration
  const policy = await hub.policy();
  console.log("\n========== Event Policy ==========");
  console.log("Min Seat Number:", policy.minSeatNumber.toString());
  console.log("Min Access Level:", policy.minAccessLevel.toString());
  console.log("Min Validity Period:", policy.minValidityPeriod.toString(), "seconds");
  console.log("Base Price Per Tier:", policy.basePricePerTier.toString(), "wei");
  console.log("Max Transfers:", policy.maxTransfers.toString());

  console.log("\n========== Deployment Summary ==========");
  console.log("Network:", hre.network.name);
  console.log("Contract Address:", hubAddress);
  console.log("Owner Address:", deployer.address);
  console.log("Gas Used:", "Check transaction on explorer");

  // Save deployment info
  const fs = require("fs");
  const deploymentInfo = {
    network: hre.network.name,
    contractAddress: hubAddress,
    owner: deployer.address,
    deployedAt: new Date().toISOString(),
    modules: [
      "TicketTypes",
      "TicketAccessControl",
      "TicketCore",
      "TicketValidation",
      "TicketTransfer",
      "PrivySeatHub"
    ],
    version: "2.0.0"
  };

  fs.writeFileSync(
    "./deployment-info.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("\nDeployment info saved to deployment-info.json");

  // Verification instructions
  if (hre.network.name === "sepolia") {
    console.log("\n========== Verification Instructions ==========");
    console.log("To verify the contract on Etherscan, run:");
    console.log(`npx hardhat verify --network sepolia ${hubAddress}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });