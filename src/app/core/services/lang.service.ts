import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class TranslationService {
  private translate = inject(TranslateService);
  private readonly STORAGE_KEY = 'app_lang';

  constructor() {
    this.translate.addLangs(['en', 'ar']);

    let savedLang = 'en';
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      savedLang = localStorage.getItem(this.STORAGE_KEY) || 'en';
    }

    this.translate.setFallbackLang('en');
    this.translate.use(savedLang);
    this.setDirection(savedLang);

  }

  useLanguage(lang: string) {
    this.translate.use(lang);
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, lang);
    }
    this.setDirection(lang);
  }

  getCurrentLang(): string {
    return this.translate.getCurrentLang() || this.translate.getFallbackLang() || 'en';
  }

  instant(key: string): string {
    return this.translate.instant(key);
  }

  private setDirection(lang: string) {
    if (typeof document !== 'undefined') {
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    }
  }
}
