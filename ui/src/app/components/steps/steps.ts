import { Component, computed, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-steps',
  styleUrl: './steps.css',
  templateUrl: './steps.html',
})
export class Steps {
  tokenSymbol = input.required<string>();

  steps = computed(() => [
    {
      n: '01',
      title: 'Connect',
      body: 'Connect MetaMask or another injected wallet on the network the sale is deployed to.',
    },
    {
      n: '02',
      title: 'Choose an amount',
      body: `Pick a whole number of tokens. ${this.tokenSymbol()} has no decimals, so 1 means one full token.`,
    },
    {
      n: '03',
      title: 'Pay exactly',
      body: 'buyTokens(n) checks that the ETH sent equals n * tokenPrice. The page works that out for you.',
    },
    {
      n: '04',
      title: `Receive ${this.tokenSymbol()}`,
      body: 'The contract transfers your tokens and emits a Sell event, which shows up in the feed below.',
    },
  ]);
}
