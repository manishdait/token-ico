import { Service } from '@angular/core';
import { ContractTransactionResponse, JsonRpcProvider, JsonRpcSigner } from 'ethers';
import { SimpleToken__factory } from '../generated/types/factories/SimpleToken.sol/SimpleToken__factory';
import { environment } from '../../environments/environment';
import { SimpleToken, TokenICO, TokenICO__factory } from '../generated/types';

export interface TokenInfo {
  name: string;
  symbol: string;
  totalSupply: bigint;
}

export interface SaleEvent {
  buyer: string;
  numberOfTokens: bigint;
  blockNumber: number | null;
  txHash: string | null;
}

@Service()
export class ContractService {
  private rpcProvider = new JsonRpcProvider(environment.RPC_URL);

  private tokenContract: SimpleToken = SimpleToken__factory.connect(
    environment.TOKEN_CONTRACT_ID,
    this.rpcProvider,
  );

  private tokenSaleContract: TokenICO = TokenICO__factory.connect(
    environment.TOKEN_SALE_CONTRACT_ID,
    this.rpcProvider,
  );

  getTokenBalance(address: string): Promise<bigint> {
    return this.tokenContract.balanceOf(address);
  }

  async buyToken(signer: JsonRpcSigner, amount: string): Promise<ContractTransactionResponse> {
    const price = await this.tokenSaleContract.tokenPrice();
    const tokens = BigInt(amount);

    return this.tokenSaleContract.connect(signer).buy(tokens, { value: tokens * price });
  }

  getContractTokenBalance(): Promise<bigint> {
    return this.tokenContract.balanceOf(environment.TOKEN_SALE_CONTRACT_ID);
  }

  getTokenSold(): Promise<bigint> {
    return this.tokenSaleContract.tokenSold();
  }

  getTokenPrice(): Promise<bigint> {
    return this.tokenSaleContract.tokenPrice();
  }

  async getTokenInfo(): Promise<TokenInfo> {
    const [name, symbol, totalSupply] = await Promise.all([
      this.tokenContract.name(),
      this.tokenContract.symbol(),
      this.tokenContract.totalSupply(),
    ]);

    return { name, symbol, totalSupply };
  }

  async getRecentSales(lookbackBlocks = 5000, limit = 8): Promise<SaleEvent[]> {
    const latest = await this.rpcProvider.getBlockNumber();
    const fromBlock = Math.max(0, latest - lookbackBlocks);
    const logs = await this.tokenSaleContract.queryFilter(
      this.tokenSaleContract.filters.Sell(),
      fromBlock,
      latest,
    );
    return logs
      .slice(-limit)
      .reverse()
      .map((log) => ({
        buyer: log.args._buyer,
        numberOfTokens: log.args._numberOfTokens,
        blockNumber: log.blockNumber,
        txHash: log.transactionHash,
      }));
  }

  onSell(callback: (sale: SaleEvent) => void): () => void {
    const event = this.tokenSaleContract.getEvent('Sell');

    const listener = (buyer: string, numberOfTokens: bigint, payload: any) =>
      callback({
        buyer,
        numberOfTokens,
        blockNumber: payload?.log?.blockNumber ?? null,
        txHash: payload?.log?.transactionHash ?? null,
      });
    this.tokenSaleContract.on(event, listener as any);
    return () => {
      this.tokenSaleContract.off(event, listener as any);
    };
  }
}
