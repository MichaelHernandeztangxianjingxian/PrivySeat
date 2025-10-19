const hre = require("hardhat");

async function main() {
  console.log("\n🎫 部署 PrivySeat 模块化合约...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("部署地址:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("账户余额:", hre.ethers.formatEther(balance), "ETH\n");

  console.log("正在部署 PrivySeatHub...");
  const PrivySeatHub = await hre.ethers.getContractFactory("PrivySeatHub");
  const hub = await PrivySeatHub.deploy();

  await hub.waitForDeployment();
  const hubAddress = await hub.getAddress();

  console.log("✅ PrivySeatHub 已部署到:", hubAddress);

  console.log("\n⏳ 等待区块确认...");
  await hub.deploymentTransaction().wait(5);
  console.log("✅ 5个区块确认完成\n");

  const owner = await hub.owner();
  const policy = await hub.policy();

  console.log("=== 合约信息 ===");
  console.log("Owner:", owner);
  console.log("最小座位号:", policy.minSeatNumber.toString());
  console.log("最小访问级别:", policy.minAccessLevel.toString());
  console.log("基础价格/层:", hre.ethers.formatUnits(policy.basePricePerTier, 0), "wei");
  console.log("最大转让次数:", policy.maxTransfers.toString());

  console.log("\n=== 部署完成 ===");
  console.log("合约地址:", hubAddress);
  console.log("\n请将以下地址添加到 frontend/.env:");
  console.log(`VITE_CONTRACT_ADDRESS=${hubAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
