import hre from "hardhat";

async function main() {
  console.log("🎫 Deploying PrivyTicket Contract...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer Address:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account Balance:", hre.ethers.formatEther(balance), "ETH\n");

  // Deploy contract
  console.log("Deploying PrivyTicket...");
  const PrivyTicket = await hre.ethers.getContractFactory("PrivyTicket");
  const contract = await PrivyTicket.deploy();

  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();

  console.log("✅ PrivyTicket deployed to:", contractAddress);

  // Wait for confirmations
  console.log("\n⏳ Waiting for block confirmations...");
  await contract.deploymentTransaction().wait(5);
  console.log("✅ 5 block confirmations complete");

  console.log("\n=== Deployment Complete ===");
  console.log("Contract Address:", contractAddress);
  console.log("\nAdd this address to webapp/.env:");
  console.log(`VITE_CONTRACT_ADDRESS=${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
