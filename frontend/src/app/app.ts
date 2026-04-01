import { Component, inject, signal } from '@angular/core';
import { WalletService } from './wallet.service'
import { ContractService } from './contract.service';
import { formatEther } from 'ethers';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private wallet = inject(WalletService);
  private contract = inject(ContractService);

  cost = signal(0);

  walletAddress = this.wallet.address;
  tokenBalance = this.wallet.tokenBalance;
  installMetamask = this.wallet.installMetamask;
  
  progress = signal("0");
  tokenPrice = signal("0");
  processing = signal(false);

  constructor() {
    this.getTokenPrice();
    this.calculateProgress();
  }

  async connectWallet() {
    try {
      await this.wallet.connect();
    } catch (err) {
      console.error(err);
    }
  }

  async buy(amountInput: HTMLInputElement) {
    if (this.processing()) return;
    try {
      this.processing.set(true);
      
      const tx = await this.contract.buyToken(this.wallet.signer!, amountInput.value);
      const receipt = await tx.wait();
      

      await this.calculateProgress();
      this.processing.set(false);

      amountInput.value = '';

      alert(`Success buying ${amountInput.value} SIMP.`);
    } catch (err) {
      console.error(err);
    }
  }

  async calculateProgress() {
    try {
      const tokenBalance = await this.contract.getContractTokenBalance();
      const sold = await this.contract.getTokenSold();

      const total = tokenBalance + sold;
      let percentage = (parseInt(sold.toString())/ parseInt(total.toString())) * 100;

      if (isNaN(percentage)) percentage = 0;

      const formatted = percentage.toFixed(1);
      this.progress.set(formatted);
    } catch (err) {
      console.log(err);
    }
  }

  async getTokenPrice() {
    try {
      const price = await this.contract.getTokenPrice();
      const eth = formatEther(price);

      this.tokenPrice.set(eth);
    } catch (err) {
      console.error(err);
    }
  }

  estimateCost(amount: string) {
    const cost = parseInt(amount) * parseFloat(this.tokenPrice());
    if (!isNaN(cost)) {
      this.cost.set(cost);
    } else {
      this.cost.set(0);
    }
  }

  async addToken() {
    try {
      await this.wallet.addTokenToMetaMask()
    } catch (err) {
      console.error(err);
    }
  }
}
