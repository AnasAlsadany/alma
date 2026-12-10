import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-page-head',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './page-head.component.html',
  styleUrl: './page-head.component.css',
})
export class PageHeadComponent {
  @Input() subTitle: string = '';
  @Input() subTitleLink: string | string[] | null = null;
  @Input() title: string = '';
  @Input() description: string = '';
  @Input() padge: string = '';
  @Input() padgeClass: string = '';

}
