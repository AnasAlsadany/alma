import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrivacyService } from '../privacy.service';

@Component({
  selector: 'app-privacy-policy-feature',
  imports: [CommonModule],
  templateUrl: './privacy-policy.component.html',
  styleUrl: './privacy-policy.component.css'
})
export class PrivacyPolicyFeatureComponent {
  allPrivacyPolicy: any[] = [];
  loading = true;
  error: string | null = null;

  constructor(private privacyService: PrivacyService) {}

  ngOnInit(): void {
    this.loadPrivacyPolicy();
  }

  loadPrivacyPolicy(): void {
    this.loading = true;
    this.error = null;

    this.privacyService.getPrivacyPolicyLegacy().subscribe({
      next: (response) => {
        this.allPrivacyPolicy = response.data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading privacy policy:', error);
        this.error = 'Failed to load privacy policy. Please try again later.';
        this.loading = false;
      }
    });
  }
}
