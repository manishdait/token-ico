import { Injectable } from "@angular/core";
import { SimpleToken, SimpleTokenSale, SimpleTokenSale__factory, SimpleToken__factory } from "../../../types/ethers-contracts/index";
import { ContractTransactionResponse, ethers, JsonRpcProvider, JsonRpcSigner, parseEther } from "ethers";
import { WalletService } from "./wallet.service";

@Injectable({
  providedIn: 'root'
})
export class ContractService {
  private rpcProvider = new JsonRpcProvider("http://127.0.0.1:8545");
  private tokenContract: SimpleToken;
  private tokenSaleContract: SimpleTokenSale;


  constructor() {
    this.tokenContract = SimpleToken__factory.connect("0x5FbDB2315678afecb367f032d93F642f64180aa3", this.rpcProvider)
    this.tokenSaleContract = SimpleTokenSale__factory.connect("0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512", this.rpcProvider);
  }

  async getTokenBalance(address: string) {
    try {
      return await this.tokenContract.balanceOf(address);
    } catch(err) {
      throw err;
    }
  }

  async buyToken(signer: JsonRpcSigner, amount: string): Promise<ContractTransactionResponse>{
    try {
      const price = await this.tokenSaleContract.tokenPrice();
      const tokens = BigInt(amount);
      const value = tokens * price;

      return await this.tokenSaleContract.connect(signer).buyTokens(tokens, {value: value});
    } catch (err) {
      throw err;
    }
  }

  async getContractTokenBalance() {
    try {
      return await this.tokenContract.balanceOf("0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512");
    } catch (err) {
      throw err;
    }
  }

  async getTokenSold() {
    try {
      return await this.tokenSaleContract.tokensSold();
    } catch (err) {
      throw err;
    }
  }

  async getTokenPrice() {
    try {
      return await this.tokenSaleContract.tokenPrice();
    } catch (err) {
      throw err;
    }
  }
}