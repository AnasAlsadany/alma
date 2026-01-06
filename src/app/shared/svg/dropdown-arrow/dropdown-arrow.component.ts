import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dropdown-arrow',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dropdown-arrow.component.html',
  styleUrl: './dropdown-arrow.component.css'
})
export class DropdownArrowComponent {
  @Input() isOpen: boolean = false;
}
