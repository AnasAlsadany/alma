import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrivacyService } from '../privacy.service';

@Component({
  selector: 'app-terms-conditions-feature',
  imports: [CommonModule],
  templateUrl: './terms-conditions.component.html',
  styleUrl: './terms-conditions.component.css'
})
export class TermsConditionsFeatureComponent implements OnInit {
  allTermsConditions: any[] = [];
  loading = true;
  error: string | null = null;

  constructor(private privacyService: PrivacyService) {}

  ngOnInit(): void {
    this.loadTermsConditions();
  }

  loadTermsConditions(): void {
    this.loading = true;
    this.error = null;

    this.privacyService.getTermsConditions().subscribe({
      next: (response) => {
        this.allTermsConditions = response.data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading terms and conditions:', error);
        this.error = 'Failed to load terms and conditions. Please try again later.';
        this.loading = false;
      }
    });
  }
}
