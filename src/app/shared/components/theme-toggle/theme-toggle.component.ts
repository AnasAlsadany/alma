import { ThemeService } from './../../../core/services/theme.service';
import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './theme-toggle.component.html',
  styleUrl: './theme-toggle.component.css',
})
export class ThemeToggleComponent {
  @Output() themeChange = new EventEmitter<boolean>();

  constructor(private _ThemeService: ThemeService) { }
  isDarkMode = false;

  ngOnInit(): void {
    this.isDarkMode = this._ThemeService.getTheme() === 'dark';
  }

  toggleDarkMode(): void {
    this.isDarkMode = !this.isDarkMode;
    this.themeChange.emit(this.isDarkMode);
    const mode = this.isDarkMode ? 'dark' : 'light';
    this._ThemeService.setTheme(mode);
  }

  setThemeMode(isDark: boolean): void {
    this.isDarkMode = isDark;
    this.themeChange.emit(this.isDarkMode);
  }
}
