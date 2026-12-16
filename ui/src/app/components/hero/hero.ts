import { Component, input } from '@angular/core';
import { toEth, toSimp } from '../../shared';

@Component({
  imports: [],
  selector: 'app-hero',
  styleUrl: './hero.css',
  templateUrl: './hero.html',
})
export class Hero {
  tokenName = input.required<string>();
  tokenSymbol = input.required<string>();
  totalSupply = input.required<bigint>();
  allocation = input.required<bigint>();
  tokenPrice = input.required<bigint>();
  loading = input.required<boolean>();

  eth = toEth;
  simp = toSimp;
}
