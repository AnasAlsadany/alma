import { Component, Input, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-branding-logo',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './branding-logo.component.html',
  styleUrls: ['./branding-logo.component.css' , '../../add-client.component.css' , '../auth-setting.component.css']
})
export class BrandingLogoComponent implements OnInit {
  @Input() form?: FormGroup;
  @Input() submitted: boolean = false;

  @ViewChild('logoFileInput', { static: false }) logoFileInput!: ElementRef<HTMLInputElement>;

  selectedLogo: File | null = null;
  logoPreviewUrl: string = '';
  isDragOver: boolean = false;
  maxFileSize: number = 2 * 1024 * 1024; // 2MB in bytes

  // Company Title properties
  companyTitleEnabled: boolean = true;
  companyTitle: string = '';

  ngOnInit() {
    // Component initialization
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

  isImageFile(file: File): boolean {
    return file.type.startsWith('image/');
  }

  removeLogo() {
    this.selectedLogo = null;
    this.logoPreviewUrl = '';
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}
