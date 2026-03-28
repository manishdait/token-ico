import type { HardhatEthers, HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/types";
import type { SimpleTokenSale } from "../types/ethers-contracts/SimpleTokenSale.js";
import type { SimpleToken } from "../types/ethers-contracts/SimpleToken.js";
import { network } from "hardhat";
import { assert, expect } from "chai";
import { ethers, parseEther, ZeroAddress } from "ethers";

describe("Simple Token Sale", async() => {
  const initialTokenSupply = 1000000n;
  const tokenPrice = parseEther("0.01");

  const provisionTokens = 750000n;

  let ethers: HardhatEthers;
  let signers: HardhatEthersSigner[];
  let tokenContract: SimpleToken;
  let saleContract: SimpleTokenSale;

  beforeEach(async() => {
    ethers = (await network.connect()).ethers;
    signers = await ethers.getSigners();

    tokenContract = await (await ethers.getContractFactory('SimpleToken'))
      .deploy(initialTokenSupply);
    
    saleContract = await (await ethers.getContractFactory('SimpleTokenSale'))
      .deploy(await tokenContract.getAddress(), tokenPrice);
  });

  describe("constructor", async() => {
    it("should create contract with proper values", async() => {
      const tokenContract = await saleContract.tokenContract();
      const price = await saleContract.tokenPrice();

      expect(tokenContract).to.not.equal(ZeroAddress);
      assert.equal(price, tokenPrice);
    });
  });

  describe("buyToken", async() => {
    beforeEach(async() => {
      const saleContractAddress = await saleContract.getAddress();
      await tokenContract.transfer(saleContractAddress, provisionTokens);
    });

    it("should raise error when buy token for less price", async() => {
      await expect(saleContract.connect(signers[1]).buyTokens(1, {value: tokenPrice - 1n}))
        .to.be.revertedWith("Invalid price");
    });

    it("should raise error when buy token for greater price", async() => {
      await expect(saleContract.connect(signers[1]).buyTokens(1, {value: tokenPrice + 1n}))
        .to.be.revertedWith("Invalid price");
    });

    it("should raise error when no sufficient available tokens", async() => {
      await expect(saleContract.connect(signers[1])
        .buyTokens(provisionTokens + 1n, {value: tokenPrice * (provisionTokens + 1n)}))
        .to.be.revertedWith("No sufficient tokens");
    });

    it("should successfully by token and update state", async() => {
      const amount = 1n;
      const price = amount * tokenPrice;
      const buyer = signers[1];

      const contractBalance = await tokenContract.balanceOf(await saleContract.getAddress());
      const buyerBalance = await tokenContract.balanceOf(buyer);
      const tokenSold = await saleContract.tokensSold();

      await expect(saleContract.connect(buyer).buyTokens(amount, {value: price}))
        .to.emit(saleContract, "Sell")
        .withArgs(buyer, amount);
      
      const newContractBalance = await tokenContract.balanceOf(await saleContract.getAddress());
      const newBuyerBalance = await tokenContract.balanceOf(buyer);
      const newTokenSold = await saleContract.tokensSold();

      assert.equal(newContractBalance, contractBalance - amount);
      assert.equal(newBuyerBalance, buyerBalance + amount);
      assert.equal(newTokenSold, tokenSold + amount);
    });
  });

  describe("endSale", async() => {
    it("should raise error when non admin try to end sale", async() => {
      await expect(saleContract.connect(signers[1]).endSale())
        .to.be.revertedWith("Unauthorize");
    });

    it("should end sale if admin calls the function", async() => {
      await saleContract.endSale();
      await expect(saleContract.connect(signers[1]).buyTokens(1, {value: tokenPrice}))
        .to.be.rejectedWith("Contract Paused");
    });

    it("should end sale if admin calls and transfer funds", async() => {
      const saleContractAddress = await saleContract.getAddress();
      await tokenContract.transfer(saleContractAddress, provisionTokens);

      const amount = 1n;
      const price = amount * tokenPrice;
      const buyer = signers[1];

      await saleContract.connect(buyer).buyTokens(amount, {value: price});
      
      const adminBalance = await ethers.provider.getBalance(signers[0].address);

      const contractTokenBalance = await tokenContract.balanceOf(saleContractAddress);
      const adminTokenBalance = await tokenContract.balanceOf(signers[0]);

      await saleContract.endSale();

      const newContractEthBalance = await ethers.provider.getBalance(saleContractAddress);
      const newAdminBalance = await ethers.provider.getBalance(signers[0].address);

      const newContractTokenBalance = await tokenContract.balanceOf(saleContractAddress);
      const newAdminTokenBalance = await tokenContract.balanceOf(signers[0]);

      assert.equal(newContractTokenBalance, 0n);
      assert.equal(newAdminTokenBalance, adminTokenBalance + contractTokenBalance);
      assert.equal(newContractEthBalance, 0n);
      expect(newAdminBalance).to.be.greaterThan(adminBalance);
    });
  });
});