import { network } from "hardhat";
import type { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/types";
import type { CertificateRegistry } from "../types/ethers-contracts/CertificateRegistry.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main(): Promise<void> {
  const conn = await network.connect();
  const networkName: string = conn.networkName;

  const [deployer] = await conn.ethers.getSigners() as HardhatEthersSigner[];

  console.log("═══════════════════════════════════════════");
  console.log("  CertificateRegistry Deployment");
  console.log("═══════════════════════════════════════════");
  console.log(`  Deployer : ${deployer.address}`);
  console.log(`  Network  : ${networkName}`);
  console.log(`  Balance  : ${conn.ethers.formatEther(await deployer.provider!.getBalance(deployer.address))} ETH/MATIC`);
  console.log("───────────────────────────────────────────");

  // Deploy CertificateRegistry
  const Registry = await conn.ethers.getContractFactory("CertificateRegistry");
  console.log("\n⏳ Deploying CertificateRegistry...");

  const registry = await Registry.deploy(deployer.address) as unknown as CertificateRegistry;
  await registry.waitForDeployment();

  const address = await registry.getAddress();
  console.log(`✅ CertificateRegistry deployed to: ${address}`);

  // Save deployment info to a JSON file (used by backend)
  const deploymentInfo = {
    network: networkName,
    chainId: (await deployer.provider!.getNetwork()).chainId.toString(),
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
    contracts: {
      CertificateRegistry: {
        address,
        deployTx: registry.deploymentTransaction()?.hash,
      },
    },
  };

  const outDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const outFile = path.join(outDir, `${networkName}.json`);
  fs.writeFileSync(outFile, JSON.stringify(deploymentInfo, null, 2));
  console.log(`\n📄 Deployment info saved to: deployments/${networkName}.json`);

  // If not local, prompt to verify on Polygonscan
  if (networkName !== "localhost" && networkName !== "hardhat") {
    console.log("\n💡 To verify on Polygonscan, run:");
    console.log(`   npx hardhat verify --network ${networkName} ${address} "${deployer.address}"`);
  }

  console.log("\n═══════════════════════════════════════════");
  console.log("  Done! Add this to your backend .env:");
  console.log(`  CONTRACT_ADDRESS=${address}`);
  console.log("═══════════════════════════════════════════\n");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
