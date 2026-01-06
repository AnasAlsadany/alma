import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { DistinationListFeatureComponent } from './distination-list-feature/distination-list-feature.component';
import { GradeListFeatureComponent } from './grade-list-feature/grade-list-feature.component';
import { ClassificationService } from './classification.service';

@Component({
  selector: 'app-classification',
  imports: [CommonModule, TranslateModule, DistinationListFeatureComponent, GradeListFeatureComponent],
  templateUrl: './classification.component.html',
  styleUrl: './classification.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class ClassificationComponent {
  activeTab = signal<'grade' | 'destination'>('grade');

  constructor(private classificationService: ClassificationService) {}

  setActiveTab(tab: 'grade' | 'destination'): void {
    this.activeTab.set(tab);
  }

  openAddGradeModal(): void {
    this.classificationService.openAddModal('grade');
  }

  openAddDestinationModal(): void {
    this.classificationService.openAddModal('destination');
  }

  
}
