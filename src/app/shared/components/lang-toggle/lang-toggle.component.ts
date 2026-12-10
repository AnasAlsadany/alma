import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClickOutsideDirective } from '../../directives/click-outside.directive';
import { TranslationService } from '../../../core/services/lang.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

interface Language {
  code: string;
  name: string;
  flag: string;
}

@Component({
  selector: 'app-lang-toggle',
  standalone: true,
  imports: [CommonModule, ClickOutsideDirective , TranslateModule],
  templateUrl: './lang-toggle.component.html',
  styleUrl: './lang-toggle.component.css'
})
export class LangToggleComponent implements OnInit, OnDestroy {
  isDropdownOpen = false;
  currentLanguage: Language = { code: 'en', name: 'English', flag: '🇬🇧' };
  private destroy$ = new Subject<void>();

  languages: Language[] = [
    { code: 'ar', name: 'Arabic', flag: '🇯🇴' },
    { code: 'en', name: 'English', flag: '🇬🇧' }
  ];

  constructor(
    private translationService: TranslationService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    // Initialize currentLanguage based on the actual current language
    this.updateCurrentLanguage();

    // Subscribe to language changes to update the dropdown selection
    this.translate.onLangChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((event) => {
        this.updateCurrentLanguage();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateCurrentLanguage(): void {
    const currentLangCode = this.translationService.getCurrentLang();
    const foundLanguage = this.languages.find(lang => lang.code === currentLangCode);
    if (foundLanguage) {
      this.currentLanguage = foundLanguage;
    }
  }

  toggleDropdown(): void {
    this.isDropdownOpen = !this.isDropdownOpen;
    // Update current language when opening dropdown to ensure it's always in sync
    if (this.isDropdownOpen) {
      this.updateCurrentLanguage();
    }
  }

  selectLanguage(language: Language): void {
    this.currentLanguage = language;
    this.isDropdownOpen = false;
    this.translationService.useLanguage(language.code);
  }

  closeDropdown(): void {
    this.isDropdownOpen = false;
  }
}
