import { Component, computed, inject, input, output, signal } from '@angular/core';
import { WalletService } from '../../services/wallet';
import { ContractService } from '../../services/contract';
import { Busy, shortAddress, Status, toEth, toSimp } from '../../shared';
import { formatUnits } from 'ethers';

@Component({
  imports: [],
  selector: 'app-buy-card',
  styleUrl: './buy-card.css',
  templateUrl: './buy-card.html',
})
export class BuyCard {
  private wallet = inject(WalletService);
  private contract = inject(ContractService);

  tokenName = input.required<string>();
  tokenSymbol = input.required<string>();
  totalSupply = input.required<bigint>();
  tokenBalance = input.required<string>();
  allocation = input.required<bigint>();
  tokenPrice = input.required<bigint>();
  sold = input.required<bigint>();
  remaining = input.required<bigint>();

  walletAddress = input.required<string | null>();
  installMetamask = input.required<boolean>();

  loading = input.required<boolean>();
  loadError = input.required<string | null>();
  busy = input.required<Busy>();
  status = input.required<Status | null>();

  connectEvent = output<void>();
  loadSaleEvent = output<void>();
  onSatatusChange = output<Status | null>();
  onBusyChange = output<Busy>();

  readonly quickAmounts = [10, 100, 1000, 5000];

  amount = signal('100');

  progress = computed(() => {
    const total = this.allocation();
    return total > 0n ? Number((this.sold() * 10000n) / total) / 100 : 0;
  });

  soldOut = computed(() => !this.loading() && !this.loadError() && this.remaining() === 0n);
  qty = computed(() => (/^\d+$/.test(this.amount().trim()) ? BigInt(this.amount().trim()) : 0n));
  hasQty = computed(() => this.qty() > 0n);
  cost = computed(() => this.qty() * this.tokenPrice());

  salePct = computed(() => {
    const s = this.totalSupply();
    return s > 0n ? Math.round(Number((this.allocation() * 10000n) / s) / 100) : 75;
  });
  heldByDeployer = computed(() => {
    const rest = this.totalSupply() - this.allocation();
    return rest > 0n ? rest : 0n;
  });
  raiseAtSellOut = computed(() => this.allocation() * this.tokenPrice());

  buyLabel = computed(() => {
    if (this.busy() === 'confirm') return 'Confirm in wallet…';
    if (this.busy() === 'mining') return 'Waiting for block…';
    if (!this.walletAddress()) return 'Connect wallet to buy';
    if (this.soldOut()) return 'Sold out';
    if (this.qty() <= 0n) return 'Enter an amount';
    if (this.qty() > this.remaining()) return 'Not enough tokens left';
    return `Buy ${this.fmt(this.qty())} ${this.tokenSymbol()}`;
  });
  buyDisabled = computed(() => {
    if (this.busy() !== 'idle' || this.loading()) return true;
    if (!this.walletAddress()) return false; // button acts as "connect"
    return this.qty() <= 0n || this.qty() > this.remaining();
  });

  eth = toEth;
  short = shortAddress;

  constructor() {}

  addToWallet() {
    this.wallet.addTokenToMetaMask();
  }

  onAmountInput(event: Event) {
    this.amount.set((event.target as HTMLInputElement).value);
  }

  step(delta: number) {
    const next = this.qty() + BigInt(delta);
    this.amount.set((next < 1n ? 1n : next).toString());
  }

  setAmount(n: number) {
    this.amount.set(String(n));
  }

  async buy() {
    if (!this.walletAddress()) return this.connect();
    const signer = this.wallet.signer;
    if (!signer) return this.connect();

    this.setStatus(null);
    this.setBusy('confirm');

    try {
      const tx = await this.contract.buyToken(signer, this.qty().toString());
      this.setBusy('mining');
      this.setStatus({ kind: 'info', text: `Submitted ${this.short(tx.hash)}` });

      await tx.wait();

      this.setStatus({
        kind: 'ok',
        text: `Bought ${this.fmt(this.qty())} ${this.tokenSymbol()} · ${this.short(tx.hash)}`,
      });

      await Promise.all([this.loadSale(), this.wallet.getTokenBalance()]);
    } catch (e) {
      this.setStatus({ kind: 'err', text: this.niceError(e) });
    } finally {
      this.setBusy('idle');
    }
  }

  connect() {
    this.connectEvent.emit();
  }

  loadSale() {
    this.loadSaleEvent.emit();
  }

  setStatus(value: Status | null) {
    this.onSatatusChange.emit(value);
  }

  setBusy(value: Busy) {
    this.onBusyChange.emit(value);
  }

  fmt(n: bigint | number | string): string {
    return Number(n).toLocaleString('en-US');
  }

  private niceError(e: any): string {
    if (e?.code === 'ACTION_REJECTED' || e?.code === 4001) return 'Transaction rejected in wallet.';
    if (e?.code === 'INSUFFICIENT_FUNDS') return 'Not enough ETH to cover the tokens and gas.';
    const msg: string = e?.reason || e?.shortMessage || e?.message || 'Something went wrong.';
    return msg.length > 140 ? msg.slice(0, 140) + '…' : msg;
  }

  simp(value: string): string {
    let v = BigInt(value);
    return toSimp(v);
  }

  simpInt(value: bigint): string {
    return toSimp(value);
  }

  formatSimp(value: bigint): string {
    return this.fmt(formatUnits(value, 18));
  }
}
