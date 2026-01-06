import { Component, ViewChild } from '@angular/core';
import { GradeListFeatureComponent } from "../../../../feature/classification/grade-list-feature/grade-list-feature.component";

@Component({
  selector: 'app-grade',
  imports: [GradeListFeatureComponent],
  templateUrl: './grade.component.html',
  styleUrl: './grade.component.css'
})
export class GradeComponent {
  @ViewChild(GradeListFeatureComponent) gradeListComponent!: GradeListFeatureComponent;
}
