import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-page-head',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './page-head.component.html',
  styleUrl: './page-head.component.css',
})
export class PageHeadComponent {
  @Input() subTitle: string = '';
  @Input() title: string = '';
  @Input() description: string = '';
  @Input() padge: string = '';
  @Input() padgeClass: string = '';

}
