import { ethers } from "ethers";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log("\n🎫 Deploying PrivyTicket Contract...\n");

  const provider = new ethers.JsonRpcProvider(
    process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com"
  );
  const deployer = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

  console.log("Deployer Address:", deployer.address);
  const balance = await provider.getBalance(deployer.address);
  console.log("Account Balance:", ethers.formatEther(balance), "ETH\n");

  const artifactPath = path.join(__dirname, "../artifacts/contracts/PrivyTicket.sol/PrivyTicket.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  console.log("Deploying PrivyTicket...");
  const PrivyTicket = new ethers.ContractFactory(artifact.abi, artifact.bytecode, deployer);
  const contract = await PrivyTicket.deploy();

  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();

  console.log("✅ PrivyTicket deployed to:", contractAddress);

  console.log("\n⏳ Waiting for block confirmations...");
  await contract.deploymentTransaction().wait(5);
  console.log("✅ 5 block confirmations complete\n");

  console.log("=== Deployment Complete ===");
  console.log("Contract Address:", contractAddress);
  console.log("\nAdd this to webapp/.env:");
  console.log(`VITE_CONTRACT_ADDRESS=${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
