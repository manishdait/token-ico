import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
import { defineConfig } from "hardhat/config";
import * as dotenv from "dotenv";

dotenv.config();

const sepoliaConfig =
  process.env.SEPOLIA_RPC_URL && process.env.SEPOLIA_PRIVATE_KEY
    ? {
        type: "http" as const,
        url: process.env.SEPOLIA_RPC_URL,
        accounts: [process.env.SEPOLIA_PRIVATE_KEY],
      }
    : undefined;

export default defineConfig({
  plugins: [hardhatToolboxMochaEthersPlugin],
  solidity: {
    version: "0.8.28",
  },
  networks: {
    hardhat: {
      type: "http",
      url: "http://127.0.0.1:8545",
      chainId: 31337,
      chainType: 'generic'
    },
    ...(sepoliaConfig && { sepolia: sepoliaConfig }),
  },
});
