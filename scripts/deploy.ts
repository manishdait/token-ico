import { parseEther } from "ethers";
import { network } from "hardhat";
const { ethers } = await network.connect({network: "hardhat"});


async function main() {
  const tokenPrice = parseEther("0.01");
  const initialTokenSupply = 1000000n;
  const provisionTokens = 750000n;

  const tokenContractFactory = await ethers.getContractFactory('SimpleToken');
  const tokenContract = await tokenContractFactory.deploy(initialTokenSupply);
  const tokenAddress = await tokenContract.getAddress();

  console.log(`Token contract deployed at: ${tokenAddress}`);

  const saleContractFactory = await ethers.getContractFactory('SimpleTokenSale');
  const saleContract = await saleContractFactory.deploy(tokenAddress, tokenPrice);
  const saleAddress = await saleContract.getAddress();

  console.log(`Token Sale contract deploy at: ${saleAddress}`);

  await tokenContract.transfer(saleAddress, provisionTokens);
  console.log("Tokens provision to sales contract...");
}

main().then(() => {
  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});
