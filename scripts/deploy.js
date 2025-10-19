import hre from "hardhat";

async function main() {
  console.log("\n🎫 部署 ClandestineTicketGate 合约到 Sepolia...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("部署地址:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("账户余额:", hre.ethers.formatEther(balance), "ETH\n");

  // 部署合约
  const ClandestineTicketGate = await hre.ethers.getContractFactory("ClandestineTicketGate");
  console.log("正在部署合约...");

  const contract = await ClandestineTicketGate.deploy();
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log("✅ 合约已部署到:", contractAddress);

  // 等待区块确认
  console.log("\n⏳ 等待区块确认...");
  await contract.deploymentTransaction().wait(5);
  console.log("✅ 5个区块确认完成\n");

  // 获取初始状态
  const policy = await contract.policy();
  const owner = await contract.owner();

  console.log("=== 合约初始状态 ===");
  console.log("Owner:", owner);
  console.log("最小座位号:", policy.minSeatNumber.toString());
  console.log("最小访问级别:", policy.minAccessLevel.toString());
  console.log("最小有效期:", (Number(policy.minValidityPeriod) / 86400).toString(), "天");
  console.log("有效期缓冲:", (Number(policy.expiryBuffer) / 86400).toString(), "天");
  console.log("每层基础价格:", hre.ethers.formatEther(policy.basePricePerTier), "ETH");
  console.log("需求倍数:", policy.demandMultiplierBps.toString(), "bps (1.5x)");
  console.log("版税率:", policy.royaltyRateBps.toString(), "bps (5%)");
  console.log("最大转让次数:", policy.maxTransfers.toString());
  console.log("欺诈阈值:", policy.fraudThreshold.toString());

  console.log("\n=== 部署完成 ===");
  console.log("请将以下地址添加到前端配置文件:");
  console.log("VITE_CONTRACT_ADDRESS=" + contractAddress);
  console.log("\n验证合约命令:");
  console.log(`npx hardhat verify --network sepolia ${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
