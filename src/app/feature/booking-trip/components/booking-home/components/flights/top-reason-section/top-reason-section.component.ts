import {  NgStyle } from '@angular/common';
import { Component, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

export interface FeatureItem {
  title: string;
  description: string;
  bg: string;
  icon: string;
}
@Component({
  selector: 'app-top-reason-section',
  imports: [NgStyle, TranslateModule],
  templateUrl: './top-reason-section.component.html',
  styleUrl: './top-reason-section.component.css'
})
export class TopReasonSectionComponent {


  features = input<FeatureItem[]>([
    {
      title: 'TOP_REASONS.FEATURES.FAST_BOOKING.TITLE',
      description: 'TOP_REASONS.FEATURES.FAST_BOOKING.DESC',
      bg: '#ffe4ef',
      icon: '🚀'
    },
    {
      title: 'TOP_REASONS.FEATURES.SMART_DEALS.TITLE',
      description: 'TOP_REASONS.FEATURES.SMART_DEALS.DESC',
      bg: '#ffe9d6',
      icon: '🎯'
    },
    {
      title: 'TOP_REASONS.FEATURES.REWARDS.TITLE',
      description: 'TOP_REASONS.FEATURES.REWARDS.DESC',
      bg: '#fff7d1',
      icon: '🪙'
    },
    {
      title: 'TOP_REASONS.FEATURES.SAFE_TRAVEL.TITLE',
      description: 'TOP_REASONS.FEATURES.SAFE_TRAVEL.DESC',
      bg: '#e9ffec',
      icon: '🛡️'
    }
  ]);

}
