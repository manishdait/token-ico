import { inject, Service, signal } from '@angular/core';
import { BrowserProvider, JsonRpcSigner } from 'ethers';
import { ContractService } from './contract';
import { environment } from '../../environments/environment';

declare global {
  interface Window {
    ethereum?: any;
  }
}

@Service()
export class WalletService {
  installMetamask = signal(false);
  hasWallet: boolean = false;

  address = signal<string | null>(null);
  tokenBalance = signal<string>('0');

  private browserProvider: BrowserProvider | null = null;
  private rpcSigner: JsonRpcSigner | null = null;
  private contract = inject(ContractService);

  constructor() {
    if (window.ethereum && window.ethereum !== undefined) {
      this.hasWallet = true;
      this.autoConnect();
    }
  }

  async connect(): Promise<boolean> {
    if (!this.hasWallet) {
      this.installMetamask.set(true);
      return false;
    }

    try {
      this.browserProvider = new BrowserProvider(window.ethereum);
      await this.browserProvider.send('eth_requestAccounts', []);

      this.rpcSigner = await this.browserProvider.getSigner();

      const address = await this.rpcSigner.getAddress();
      this.address.set(address);
      await this.getTokenBalance();

      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  }

  async autoConnect() {
    this.browserProvider = new BrowserProvider(window.ethereum);

    const accounts = await this.browserProvider.send('eth_accounts', []);

    if (accounts.length > 0) {
      this.rpcSigner = await this.browserProvider.getSigner();
      this.address.set(accounts[0]);
      await this.getTokenBalance();
    }
  }

  async getTokenBalance() {
    if (this.address() !== null) {
      const balance = await this.contract.getTokenBalance(this.address()!);
      this.tokenBalance.set(balance.toString());
    }
  }

  async addTokenToMetaMask() {
    if (!this.hasWallet) {
      this.installMetamask.set(true);
      return;
    }

    const tokenAddress = environment.TOKEN_CONTRACT_ID; // TODO: replace
    const tokenSymbol = 'SIMP';
    const tokenDecimals = 0;

    try {
      const wasAdded = await window.ethereum.request({
        method: 'wallet_watchAsset',
        params: {
          type: 'ERC20',
          options: {
            address: tokenAddress,
            symbol: tokenSymbol,
            decimals: tokenDecimals,
          },
        },
      });

      if (wasAdded) {
        alert('Token has added to wallet');
      } else {
        console.log('User rejected');
      }
    } catch (err) {
      console.error(err);
    }
  }

  get provider(): BrowserProvider | null {
    return this.browserProvider;
  }

  get signer(): JsonRpcSigner | null {
    return this.rpcSigner;
  }
}
