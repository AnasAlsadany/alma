import { Component, Input, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { UrlUtils } from '../../../../../core/utils/url.utils';

@Component({
  selector: 'app-branding-logo',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './branding-logo.component.html',
  styleUrls: ['./branding-logo.component.css'  ]
})
export class BrandingLogoComponent implements OnInit {
  @Input() form?: FormGroup;
  @Input() submitted: boolean = false;

  @ViewChild('logoFileInput', { static: false }) logoFileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('darkLogoFileInput', { static: false }) darkLogoFileInput!: ElementRef<HTMLInputElement>;

  selectedLogo: File | string | null = null;
  logoPreviewUrl: string = '';
  isDragOver: boolean = false;

  // Dark logo properties
  selectedDarkLogo: File | string | null = null;
  darkLogoPreviewUrl: string = '';
  isDarkDragOver: boolean = false;

  maxFileSize: number = 2 * 1024 * 1024; // 2MB in bytes

  ngOnInit() {
    // Component initialization
  }

  // Method to load existing logo URLs (for edit mode)
  loadExistingLogos(lightLogoUrl?: string, darkLogoUrl?: string) {
    if (lightLogoUrl) {
      // Convert relative path to full URL if needed
      const fullLightUrl = this.convertToFullUrl(lightLogoUrl);
      this.selectedLogo = fullLightUrl;
      this.logoPreviewUrl = fullLightUrl;
    }
    if (darkLogoUrl) {
      // Convert relative path to full URL if needed
      const fullDarkUrl = this.convertToFullUrl(darkLogoUrl);
      this.selectedDarkLogo = fullDarkUrl;
      this.darkLogoPreviewUrl = fullDarkUrl;
    }
  }

  // Helper method to convert relative paths to full URLs
  private convertToFullUrl(url: string): string {
    return UrlUtils.toFullUrl(url);
  }

  // Logo upload methods
  triggerLogoUpload() {
    this.logoFileInput.nativeElement.click();
  }

  onLogoFileSelected(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      const file = target.files[0];
      this.handleLogoFile(file);
    }
    // Reset the input value to allow selecting the same file again
    target.value = '';
  }

  // Drag and drop methods
  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleLogoFile(files[0]);
    }
  }

  private handleLogoFile(file: File) {
    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      alert('Please select a valid file type (PDF, JPEG, or PNG)');
      return;
    }

    // Validate file size
    if (file.size > this.maxFileSize) {
      alert('File size must be less than 2MB');
      return;
    }

    this.selectedLogo = file;

    // Update form control
    if (this.form) {
      this.form.patchValue({ profile_picture_light: file });
    }

    // Create preview URL for image files
    if (this.isImageFile(file)) {
      this.createLogoPreview(file);
    } else {
      this.logoPreviewUrl = '';
    }
  }

  private createLogoPreview(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      this.logoPreviewUrl = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  isImageFile(file: File | string | null): boolean {
    if (!file) return false;
    if (typeof file === 'string') return true; // URL strings are considered images
    return file.type.startsWith('image/');
  }

  getFileName(file: File | string | null): string {
    if (!file) return '';
    if (typeof file === 'string') {
      // Extract filename from URL
      const urlParts = file.split('/');
      const filename = urlParts[urlParts.length - 1] || 'logo';
      // Remove any query parameters or fragments
      return filename.split('?')[0].split('#')[0];
    }
    return file.name;
  }

  getFileSize(file: File | string | null): number {
    if (!file) return 0;
    if (typeof file === 'string') return 0; // URLs don't have size
    return file.size;
  }

  removeLogo() {
    this.selectedLogo = null;
    this.logoPreviewUrl = '';

    // Clear form control
    if (this.form) {
      this.form.patchValue({ profile_picture_light: null });
    }
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Dark logo methods
  triggerDarkLogoUpload() {
    this.darkLogoFileInput.nativeElement.click();
  }

  onDarkLogoFileSelected(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      const file = target.files[0];
      this.handleDarkLogoFile(file);
    }
    // Reset the input value to allow selecting the same file again
    target.value = '';
  }

  // Dark logo drag and drop methods
  onDarkDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDarkDragOver = true;
  }

  onDarkDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDarkDragOver = false;
  }

  onDarkDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDarkDragOver = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleDarkLogoFile(files[0]);
    }
  }

  private handleDarkLogoFile(file: File) {
    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      alert('Please select a valid file type (PDF, JPEG, or PNG)');
      return;
    }

    // Validate file size
    if (file.size > this.maxFileSize) {
      alert('File size must be less than 2MB');
      return;
    }

    this.selectedDarkLogo = file;

    // Update form control
    if (this.form) {
      this.form.patchValue({ profile_picture_dark: file });
    }

    // Create preview URL for image files
    if (this.isImageFile(file)) {
      this.createDarkLogoPreview(file);
    } else {
      this.darkLogoPreviewUrl = '';
    }
  }

  private createDarkLogoPreview(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      this.darkLogoPreviewUrl = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeDarkLogo() {
    this.selectedDarkLogo = null;
    this.darkLogoPreviewUrl = '';

    // Clear form control
    if (this.form) {
      this.form.patchValue({ profile_picture_dark: null });
    }
  }

  // Validation methods
  isFieldInvalid(fieldName: string): boolean {
    if (!this.form) return false;
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched || this.submitted));
  }

  getFieldError(fieldName: string): string {
    if (!this.form) return '';
    const field = this.form.get(fieldName);
    if (field && field.errors && (field.dirty || field.touched || this.submitted)) {
      if (field.errors['required']) {
        return 'This field is required';
      }
    }
    return '';
  }
}
