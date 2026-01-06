import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ProfileService } from '../../feature/profile/profile.service';

@Injectable({
  providedIn: 'root'
})
export class UserColorService {
  private userColorSubject = new BehaviorSubject<string>('#FF0000'); // Default red
  public userColor$ = this.userColorSubject.asObservable();
  private isInitialized = false;

  // Available theme colors
  private themeColors = [
    { id: 'red', color: '#FF0000', name: 'Red' },
    { id: 'teal', color: '#008080', name: 'Teal' },
    { id: 'purple', color: '#800080', name: 'Purple' },
    { id: 'orange', color: '#FFA500', name: 'Orange' },
    { id: 'green', color: '#008000', name: 'Green' },
    { id: 'blue', color: '#0000FF', name: 'Blue' },
    { id: 'indigo', color: '#4B0082', name: 'Indigo' },
  ];

  constructor(
    private profileService: ProfileService
  ) {
    this.initializeUserColor();
  }

  private initializeUserColor(): void {
    // First, try to load from localStorage for immediate display
    const savedColor = localStorage.getItem('app_theme_color');
    if (savedColor) {
      this.setUserColor(savedColor);
    } else {
      // Initialize with default color if no saved color exists
      this.setUserColor('#FF0000');
    }
  }

  private loadColorFromProfile(): void {
    if (this.isInitialized) return;

    // Wait 5 seconds to ensure token is loaded before calling API
    setTimeout(() => {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          // Prefer parent's color for employees
          let savedColor: string | null = null;
          if (res?.role === 'employee') {
            savedColor = res?.user?.parent?.color_theme || res?.profile?.color_theme || null;
          } else {
            savedColor = res?.profile?.color_theme || null;
          }

          if (savedColor) {
            // Find the color ID that matches the saved hex color
            const savedColorObj = this.themeColors.find(
              (color) => color.color === savedColor
            );
            if (savedColorObj) {
              this.setUserColor(savedColorObj.color);
            }
          }
          this.isInitialized = true;
        },
        error: (error) => {
          console.error('Error loading profile color:', error);
          this.isInitialized = true;
        }
      });
    }, 0);
  }

  setUserColor(color: string): void {
    this.userColorSubject.next(color);
    localStorage.setItem('app_theme_color', color);

    // Apply color to CSS custom property
    document.documentElement.style.setProperty('--user-theme-color', color);
  }

  getUserColor(): string {
    return this.userColorSubject.value;
  }

  getThemeColors(): any[] {
    return this.themeColors;
  }

  // Method to reinitialize color when user logs in
  reinitializeColor(): void {
    this.isInitialized = false;
    this.loadColorFromProfile();
  }

  // Method to load color from user data (when user data is already available)
  loadColorFromUserData(userData: any): void {
    let savedColor = null;

    // Check different possible locations for color theme (prioritize profile at root level)
    if (userData?.profile?.color_theme) {
      savedColor = userData.profile.color_theme;
    } else if (userData?.user?.alma_profile?.color_theme) {
      savedColor = userData.user.alma_profile.color_theme;
    } else if (userData?.user?.corporate_profile?.color_theme) {
      savedColor = userData.user.corporate_profile.color_theme;
    } else if (userData?.corporate_profile?.color_theme) {
      savedColor = userData.corporate_profile.color_theme;
    } else if (userData?.user?.profile?.color_theme) {
      savedColor = userData.user.profile.color_theme;
    }

    if (savedColor) {
      const savedColorObj = this.themeColors.find(
        (color) => color.color === savedColor
      );
      if (savedColorObj) {
        this.setUserColor(savedColorObj.color);
        this.isInitialized = true;
      }
    }
    // REMOVED user_role storage
  }

  // Method to clear user color when user logs out
  clearUserColor(): void {
    // Reset to default color
    this.userColorSubject.next('#FF0000');

    // Remove from localStorage
    localStorage.removeItem('app_theme_color');

    // Reset CSS custom property to default
    document.documentElement.style.setProperty('--user-theme-color', '#FF0000');

    // Reset initialization state
    this.isInitialized = false;
  }
}
