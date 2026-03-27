import type { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/types"
import type { SimpleToken } from "../types/ethers-contracts/SimpleToken.js";
import { network } from "hardhat";
import { SimpleToken__factory } from "../types/ethers-contracts/index.js";
import { assert, expect } from "chai";

describe('SimpleToken', async () => {
  const initialTokenSupply = 100000000000000n;
  let signers: HardhatEthersSigner[];
  let contract: SimpleToken;

  beforeEach(async () => {
    const { ethers } = await network.connect();
    signers = await ethers.getSigners();
    
    const contractFactory: SimpleToken__factory = await ethers.getContractFactory('SimpleToken');
    contract = await contractFactory.deploy(initialTokenSupply);
  });

  describe("constructor", async() => {
    it("should create token with given token supply", async () => {
      const totalSupply = await contract.totalSupply();
      assert.equal(totalSupply, initialTokenSupply);
    });

    it("should initialize proper token name", async () => {
      const name = await contract.name();
      assert.equal(name, "Simple Token");
    });

    it("should initialize proper token symbol", async () => {
      const symbol = await contract.symbol();
      assert.equal(symbol, "SIMP");
    });
  });

  describe("balanceOf", async() => {
    it("all tokens should be associated to deployer account", async() => {
      const balance = await contract.balanceOf(signers[0]);
      assert.equal(balance, initialTokenSupply);
    });

    it("tokens balance must be zero for non deployer account", async() => {
      const balance = await contract.balanceOf(signers[1]);
      assert.equal(balance, 0n);
    });
  });

  describe("transfer", async() => {
    it("should throw error when from account not have enough token", async() => {
      await expect(contract.connect(signers[1]).transfer(signers[1], 1))
      .to.be.revertedWith("No sufficient token");
    });

    it("transfer token update the balance of from and to account", async() => {
      const from = signers[0];
      const to = signers[1];
      const value = 1n;
      
      const fromBalance = await contract.balanceOf(from);
      const toBalance =  await contract.balanceOf(to);

      await expect(contract.connect(from).transfer(to, value))
      .to.emit(contract, "Transfer")
      .withArgs(from, to, value);

      const newFromBalance = await contract.balanceOf(from);
      const newToBalance = await contract.balanceOf(to);

      assert.equal(newFromBalance, fromBalance - value);
      assert.equal(newToBalance, toBalance + value);
    });
  });

  describe("allowance", async() => {
    it("return an allowance for an account default 0", async() => {
      const allowance = await contract.allowance(signers[0], signers[1]);
      assert.equal(allowance, 0n);
    })
  });

  describe("approve", async() => {
    it("approve an allowance for an address", async() => {
      const from = signers[0];
      const to = signers[1];
      const value = 1n;

      await expect(contract.connect(from).approve(to, value))
      .to.emit(contract, "Approval")
      .withArgs(from, to, value);

      const allowance = await contract.allowance(from, to);
      assert.equal(allowance, value);
    });
  });

  describe("transferFrom", async() => {
    it("should raise error if from account not have enough balance", async() => {
      const from = signers[1];
      const to = signers[2];
      const value = 1n;

      await expect(contract.connect(signers[0]).transferFrom(from.address, to.address, value))
      .to.be.revertedWith("No sufficient token")
    });

    it("should raise error if spender not have enough allowance", async() => {
      const from = signers[1];
      const to = signers[2];
      const value = 1n;

      await contract.connect(signers[0]).transfer(from, 2n);
      await expect(contract.connect(signers[0]).transferFrom(from.address, to.address, value))
      .to.be.revertedWith("No sufficient allowance")
    });

    it("should transfer the to address and update value", async() => {
      const from = signers[1];
      const to = signers[2];
      const spender = signers[3];
      const value = 1n;

      await contract.connect(signers[0]).transfer(from, 2n);
      await contract.connect(from).approve(spender, 1n);

      const fromBalance = await contract.balanceOf(from);
      const toBalance =  await contract.balanceOf(to);

      await expect(contract.connect(spender).transferFrom(from, to, value))
      .to.emit(contract, "Transfer")
      .withArgs(from, to, value);

      const newFromBalance = await contract.balanceOf(from);
      const newToBalance = await contract.balanceOf(to);

      assert.equal(newFromBalance, fromBalance - value);
      assert.equal(newToBalance, toBalance + value);

      const allowance = await contract.allowance(from, spender);
      assert.equal(allowance, 0n);
    })
  })
});