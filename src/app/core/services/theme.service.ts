import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly STORAGE_KEY = 'app_theme';

  // BehaviorSubject علشان أي كومبوننت يقدر يسمع للتغييرات
  private themeSubject: BehaviorSubject<string>;

  constructor() {
    const savedTheme = localStorage.getItem(this.STORAGE_KEY) || 'light';
    this.themeSubject = new BehaviorSubject<string>(savedTheme);
  }

  // observable علشان الـ component يعمل subscribe
  get theme$() {
    return this.themeSubject.asObservable();
  }

  // القيمة الحالية
  getTheme(): string {
    return this.themeSubject.value;
  }

  // تغيير التيم
  setTheme(theme: string): void {
    localStorage.setItem(this.STORAGE_KEY, theme);
    this.themeSubject.next(theme);
    document.body.classList.remove('light', 'dark');
    document.body.classList.add(theme);
  }
}
