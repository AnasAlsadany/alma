import { Component, Input, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal, computed } from '@angular/core';
import { ClientDetails, Logo } from '../../../../../config/client-details.interface';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../../../../core/services/theme.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-corporate-details-image',
    imports: [
    CommonModule,
    TranslateModule,
  ],
  templateUrl: './corporate-details-image.component.html',
  styleUrls: ['./corporate-details-image.component.css', '../client-details.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class CorporateDetailsImageComponent implements OnInit, OnDestroy {
  @Input() clientDetails!: Logo;

  currentTheme = signal<string>('light');
  private destroy$ = new Subject<void>();

  // Computed signal for corporate logo - switches between dark and light based on theme
  corporateLogo = computed(() => {
    const darkLogo = this.clientDetails?.darkUrl;
    const lightLogo = this.clientDetails?.lightUrl;
    const theme = this.currentTheme();

    if (theme === 'dark' && darkLogo) {
      return darkLogo;
    } else if (theme === 'light' && lightLogo) {
      return lightLogo;
    } else {
      // Fallback to light logo, then dark logo, then original url
      return lightLogo || darkLogo || this.clientDetails?.url || '';
    }
  });

  constructor(
    private themeService: ThemeService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    // Set initial theme
    this.currentTheme.set(this.themeService.getTheme());

    // Subscribe to theme changes
    this.themeService.theme$
      .pipe(takeUntil(this.destroy$))
      .subscribe((theme) => {
        this.currentTheme.set(theme);
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
