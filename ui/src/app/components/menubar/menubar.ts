import { Component, input, output } from '@angular/core';
import { shortAddress } from '../../shared';

@Component({
  imports: [],
  selector: 'app-menubar',
  styleUrl: './menubar.css',
  templateUrl: './menubar.html',
})
export class Menubar {
  tokenName = input.required<string>();
  walletAddress = input.required<string | null>();

  onConnect = output<void>();

  short = shortAddress;

  connect() {
    this.onConnect.emit();
  }
}
