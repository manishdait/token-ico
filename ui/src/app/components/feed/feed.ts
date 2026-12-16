import { Component, computed, input, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { FeedItem, shortAddress, toSimp } from '../../shared';

@Component({
  imports: [],
  selector: 'app-feed',
  styleUrl: './feed.css',
  templateUrl: './feed.html',
})
export class Feed {
  readonly tokenAddress = environment.TOKEN_CONTRACT_ID;
  readonly tokenSaleAddress = environment.TOKEN_SALE_CONTRACT_ID;
  readonly functions = [
    'buyTokens(uint256)',
    'endSale()',
    'tokenPrice()',
    'tokensSold()',
    'balanceOf(address)',
    'transfer(address,uint256)',
  ];

  tokenSymbol = input.required<string>();
  tokenName = input.required<string>();
  feed = input.required<FeedItem[]>();

  copied = signal<string | null>(null);

  contracts = computed(() => [
    { label: 'SimpleTokenSale', address: this.tokenSaleAddress },
    { label: `${this.tokenName()} (${this.tokenSymbol()})`, address: this.tokenAddress },
  ]);

  short = shortAddress;
  simp = toSimp;

  constructor() {}

  async copy(value: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(value);
      this.copied.set(value);
      setTimeout(() => this.copied.set(null), 1200);
    } catch {
      /* clipboard blocked; user can select the text */
    }
  }
}
