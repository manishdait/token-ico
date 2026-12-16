import { formatEther, formatUnits } from 'ethers';
import { SaleEvent } from './services/contract';

export type Busy = 'idle' | 'confirm' | 'mining';

export interface Status {
  kind: 'info' | 'ok' | 'err';
  text: string;
}

export interface FeedItem extends SaleEvent {
  fresh: boolean;
}

export function shortAddress(addr: string | null): string {
  return addr ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : '';
}

export function toEth(wei: bigint): string {
  const s = formatEther(wei);
  return (s.endsWith('.0') ? s.slice(0, -2) : s) + ' ETH';
}

export function toSimp(value: bigint): string {
  const s = formatUnits(value, 18);
  return (s.endsWith('.0') ? s.slice(0, -2) : s) + ' SIMP';
}
