import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
TranslateModule
@Component({
  selector: 'app-about-section',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './about-section.component.html',
  styleUrl: './about-section.component.css',
})
export class AboutSectionComponent {}
