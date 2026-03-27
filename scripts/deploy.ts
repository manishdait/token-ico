import { network } from "hardhat";
const { ethers } = await network.connect({network: "hardhat"});


async function main() {
  const initialTokenSupply = 100000000000000n;

  const tokenContractFactory = await ethers.getContractFactory('SimpleToken');
  const tokenContract = await tokenContractFactory.deploy(initialTokenSupply);
  const tokenAddress = await tokenContract.getAddress();

  console.log(`Token contract deployed at: ${tokenAddress}`);
}

main().then(() => {
  process.exit(0);
}).catch(err => {
  process.exit(1);
});
