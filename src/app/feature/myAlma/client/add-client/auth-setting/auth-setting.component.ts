import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { BrandingLogoComponent } from "./branding-logo/branding-logo.component";
import { ContentComponent } from "./content/content.component";
import { BackgroundImageComponent } from "./background-image/background-image.component";
import { TranslateModule } from '@ngx-translate/core';
import { FormGroup } from '@angular/forms';


@Component({
  selector: 'app-auth-setting',
  standalone: true,
  imports: [BrandingLogoComponent,  TranslateModule],
  templateUrl: './auth-setting.component.html',
  styleUrls: ['./auth-setting.component.css' , '../add-client.component.css']
})
export class AuthSettingComponent implements OnInit {
  @Input() form?: FormGroup;
  @Input() submitted: boolean = false;

  // ViewChild references to access child components
  @ViewChild(BrandingLogoComponent, { static: false }) brandingLogoComponent!: BrandingLogoComponent;
  @ViewChild(ContentComponent, { static: false }) contentComponent!: ContentComponent;
  @ViewChild(BackgroundImageComponent, { static: false }) backgroundImageComponent!: BackgroundImageComponent;

  ngOnInit() {
    // Component initialization
  }

  // Helper methods for form validation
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
        return 'FIELD_REQUIRED';
      }
      if (field.errors['email']) {
        return 'INVALID_EMAIL';
      }
      if (field.errors['min']) {
        return 'MIN_VALUE_ERROR';
      }
      if (field.errors['minlength']) {
        return 'MIN_LENGTH_ERROR';
      }
      if (field.errors['maxlength']) {
        return 'MAX_LENGTH_ERROR';
      }
      if (field.errors['pattern']) {
        return 'INVALID_FORMAT';
      }
    }
    return '';
  }
}
