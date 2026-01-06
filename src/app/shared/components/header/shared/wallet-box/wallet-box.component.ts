import { Component, Input, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { WalletService } from '../../../../../feature/wallet/services/wallet.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-wallet-box',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './wallet-box.component.html',
  styleUrls: ['./wallet-box.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WalletBoxComponent implements OnInit, OnDestroy {
  @Input() user: any = null;
  walletBalance = signal<number>(0);
  walletCurrency = signal<string>('SAR');

  private destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    private walletService: WalletService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.getUserWallet();

    // Subscribe to transaction update events to refresh wallet balance
    this.walletService.transactionUpdate$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        // Clear cache and force refresh
        this.walletService.clearWalletCache();
        this.getUserWallet();
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getUserWallet() {
    // Force refresh when called after transaction update
    this.walletService.getUserWallet(true)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          if (res.success && res.data) {
            this.walletBalance.set(res.data.balance || 0);
            this.walletCurrency.set(res.data.currency || 'SAR');
            this.cdr.markForCheck();
          }
        },
        error: (error: any) => {
          console.error('Error loading wallet balance:', error);
          this.walletBalance.set(0);
          this.cdr.markForCheck();
        }
      });
  }

  navigateToWallet(): void {
    if (this.user?.role === 'corporate_admin') {
      this.router.navigate(['/corporate/wallet']);
    } else if (this.user?.role === 'employee') {
      this.router.navigate(['/staff/wallet']);
    } else if (this.user?.role === 'super_admin') {
      this.router.navigate(['/alma/wallet']);
    }
  }
}
