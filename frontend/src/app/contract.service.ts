import { Injectable } from "@angular/core";
import { SimpleToken, SimpleTokenSale, SimpleTokenSale__factory, SimpleToken__factory } from "../../../types/ethers-contracts/index";
import { ContractTransactionResponse, JsonRpcProvider, JsonRpcSigner } from "ethers";
import { environment } from "../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class ContractService {
  private rpcProvider = new JsonRpcProvider(environment.RPC_URL);
  private tokenContract: SimpleToken;
  private tokenSaleContract: SimpleTokenSale;


  constructor() {
    this.tokenContract = SimpleToken__factory.connect(environment.TOKEN_CONTRACT_ID, this.rpcProvider)
    this.tokenSaleContract = SimpleTokenSale__factory.connect(environment.TOKEN_SALE_CONTRACT_ID, this.rpcProvider);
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
      return await this.tokenContract.balanceOf(environment.TOKEN_SALE_CONTRACT_ID);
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