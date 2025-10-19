import { ethers } from "ethers";

const txHash = "0x6e01c96c3a9f7bb4e51f6177965f8105b0e1d6f20d5539d2da";
const rpcUrl = "https://ethereum-sepolia-rpc.publicnode.com";

const provider = new ethers.JsonRpcProvider(rpcUrl);

async function checkTransaction() {
  try {
    console.log("Fetching transaction receipt...");
    const receipt = await provider.getTransactionReceipt(txHash);
    
    if (!receipt) {
      console.log("Transaction not found");
      return;
    }
    
    console.log("\n=== Transaction Receipt ===");
    console.log("Status:", receipt.status === 1 ? "Success" : "Failed");
    console.log("Gas Used:", receipt.gasUsed.toString());
    console.log("Block:", receipt.blockNumber);
    
    if (receipt.status === 0) {
      console.log("\n=== Transaction Failed ===");
      
      // Get the transaction details
      const tx = await provider.getTransaction(txHash);
      console.log("From:", tx.from);
      console.log("To:", tx.to);
      
      // Try to replay the transaction to get the revert reason
      try {
        await provider.call(tx, tx.blockNumber);
      } catch (error) {
        console.log("\nRevert Reason:");
        console.log(error.message);
        
        // Try to extract custom error
        if (error.data) {
          console.log("\nError Data:", error.data);
        }
      }
    }
  } catch (error) {
    console.error("Error:", error.message);
  }
}

checkTransaction();
