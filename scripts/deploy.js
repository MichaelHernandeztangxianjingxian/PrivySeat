import hre from "hardhat";

async function main() {
  console.log("\n🎫 Deploying PrivyTicket contract to Sepolia...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer address:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH\n");

  // Deploy contract
  const PrivyTicket = await hre.ethers.getContractFactory("PrivyTicket");
  console.log("Deploying contract...");

  const contract = await PrivyTicket.deploy();
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log("✅ Contract deployed to:", contractAddress);

  // Wait for block confirmations
  console.log("\n⏳ Waiting for block confirmations...");
  await contract.deploymentTransaction().wait(5);
  console.log("✅ 5 block confirmations complete\n");

  // Get initial state
  const totalTickets = await contract.totalTickets();

  console.log("=== Contract Initial State ===");
  console.log("Total Tickets:", totalTickets.toString());

  console.log("\n=== Deployment Complete ===");
  console.log("Add the following address to frontend config:");
  console.log("VITE_CONTRACT_ADDRESS=" + contractAddress);
  console.log("\nVerify contract command:");
  console.log(`npx hardhat verify --network sepolia ${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
