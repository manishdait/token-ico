import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { ContractService } from './services/contract';
import { WalletService } from './services/wallet';
import { Footer } from './components/footer/footer';
import { Feed } from './components/feed/feed';
import { Steps } from './components/steps/steps';
import { Hero } from './components/hero/hero';
import { Menubar } from './components/menubar/menubar';
import { BuyCard } from './components/buy-card/buy-card';
import { Busy, FeedItem, Status } from './shared';

@Component({
  selector: 'app-root',
  imports: [Footer, Feed, Steps, Hero, Menubar, BuyCard],
  templateUrl: './app.html',
})
export class App implements OnInit, OnDestroy {
  private wallet = inject(WalletService);
  private contract = inject(ContractService);

  installMetamask = this.wallet.installMetamask;

  private unsubscribeSell: (() => void) | null = null;

  walletAddress = this.wallet.address;
  tokenBalance = this.wallet.tokenBalance;

  tokenName = signal('Simple Token');
  tokenSymbol = signal('SIMP');
  totalSupply = signal(0n);

  priceWei = signal(0n);
  sold = signal(0n);
  remaining = signal(0n);

  feed = signal<FeedItem[]>([]);
  loading = signal(true);
  loadError = signal<string | null>(null);
  busy = signal<Busy>('idle');
  status = signal<Status | null>(null);

  allocation = computed(() => this.sold() + this.remaining());

  constructor() {}

  async ngOnInit() {
    await this.loadSale();

    try {
      this.feed.set((await this.contract.getRecentSales()).map((s) => ({ ...s, fresh: false })));
    } catch {}

    this.unsubscribeSell = this.contract.onSell((sale) => {
      this.feed.update((items) => [{ ...sale, fresh: true }, ...items].slice(0, 8));
      this.loadSale();
    });
  }

  ngOnDestroy() {
    this.unsubscribeSell?.();
  }

  async loadSale() {
    try {
      const [info, price, sold, remaining] = await Promise.all([
        this.contract.getTokenInfo(),
        this.contract.getTokenPrice(),
        this.contract.getTokenSold(),
        this.contract.getContractTokenBalance(),
      ]);

      this.tokenName.set(info.name);
      this.tokenSymbol.set(info.symbol);
      this.totalSupply.set(info.totalSupply);
      this.priceWei.set(price);
      this.sold.set(sold);
      this.remaining.set(remaining);

      this.loadError.set(null);
    } catch (e) {
      console.error(e);
      this.loadError.set('Could not reach the sale contract.');
    } finally {
      this.loading.set(false);
    }
  }

  async connect() {
    const ok = await this.wallet.connect();
    if (!ok && this.installMetamask()) {
      this.status.set({ kind: 'err', text: 'No wallet found. Install MetaMask to buy.' });
    }
  }
}
