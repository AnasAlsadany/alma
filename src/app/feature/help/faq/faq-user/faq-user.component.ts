import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HelpService } from '../../help.service';
import { FAQ } from '../faq.interface';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from '../../../../shared/components/inputs/select-input/select-input.component';

@Component({
  selector: 'app-faq-user',
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './faq-user.component.html',
  styleUrl: './faq-user.component.css',
})
export class FaqUserComponent implements OnInit {
  faqs: FAQ[] = [];
  filteredFaqs: FAQ[] = [];
  isLoading = true;
  searchTerm = '';
  selectedService = '';
  expandedFaqId: number | null = null;

  services = [
    { label: 'All Services', value: '' },
    { label: 'flight', value: 'flight' },
    { label: 'cruise', value: 'cruise' },
    { label: 'hotel', value: 'hotel' },
    { label: 'car rental', value: 'car rental' },
    { label: 'visa', value: 'visa' },
    { label: 'insurance', value: 'insurance' },
    { label: 'esim', value: 'esim' },
    { label: 'excursion', value: 'excursion' },
    { label: 'holidays', value: 'holidays' },
    { label: 'cab', value: 'cab' },
  ];

  constructor(private helpService: HelpService) {}

  ngOnInit() {
    this.loadFAQs();
  }

  loadFAQs() {
    this.isLoading = true;
    this.helpService.getFAQs(1, 50).subscribe({
      next: (response) => {
        this.faqs = response.data.filter((faq) => faq.is_active);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading FAQs:', error);
        this.isLoading = false;
      },
    });
  }

  toggleFaq(faqId: number) {
    this.expandedFaqId = this.expandedFaqId === faqId ? null : faqId;
  }

  trackByFaqId(index: number, faq: FAQ): number {
    return faq.id || index;
  }
}
