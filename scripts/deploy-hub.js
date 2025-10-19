import { ethers } from "ethers";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log("\n🎫 Deploying PrivySeat Modular Contracts...\n");

  // Setup provider and wallet
  const provider = new ethers.JsonRpcProvider(
    process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com"
  );
  const deployer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

  console.log("Deployer Address:", deployer.address);

  const balance = await provider.getBalance(deployer.address);
  console.log("Account Balance:", ethers.formatEther(balance), "ETH\n");

  // Read compiled contract artifact
  const hubArtifactPath = path.join(__dirname, "../artifacts/contracts/PrivySeatHub.sol/PrivySeatHub.json");
  const hubArtifact = JSON.parse(fs.readFileSync(hubArtifactPath, "utf8"));

  console.log("Deploying PrivySeatHub...");
  const PrivySeatHub = new ethers.ContractFactory(hubArtifact.abi, hubArtifact.bytecode, deployer);
  const hub = await PrivySeatHub.deploy();

  await hub.waitForDeployment();
  const hubAddress = await hub.getAddress();

  console.log("✅ PrivySeatHub deployed to:", hubAddress);

  console.log("\n⏳ Waiting for block confirmations...");
  await hub.deploymentTransaction().wait(5);
  console.log("✅ 5 block confirmations complete\n");

  const owner = await hub.owner();
  const policy = await hub.policy();

  console.log("=== Contract Information ===");
  console.log("Owner:", owner);
  console.log("Min Seat Number:", policy.minSeatNumber.toString());
  console.log("Min Access Level:", policy.minAccessLevel.toString());
  console.log("Base Price Per Tier:", ethers.formatUnits(policy.basePricePerTier, 0), "wei");
  console.log("Max Transfers:", policy.maxTransfers.toString());

  console.log("\n=== Deployment Complete ===");
  console.log("Contract Address:", hubAddress);
  console.log("\nAdd this address to webapp/.env:");
  console.log(`VITE_CONTRACT_ADDRESS=${hubAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
