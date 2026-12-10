import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-custom-btn',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './custom-btn.component.html',
  styleUrl: './custom-btn.component.css'
})
export class CustomBtnComponent {
  @Input() text: string = '';
  @Input() icon: string = '';
  @Input() svgIcon: string = ''; // Path to SVG file
  @Input() disabled: boolean = false;
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() variant: 'primary' | 'secondary' | 'danger' | 'success' | 'active' | 'custom' = 'primary';
  @Input() padding: string = '13px 14px';
  @Input() borderRadius: string = '4px';
  @Input() fontWeight: string = '500';
  @Input() fontSize: string = '14px';
  @Input() customClass: string = '';

  @Output() buttonClick = new EventEmitter<any>();

  onClick(event: any) {
    if (!this.disabled) {
      // event.stopPropagation();
      this.buttonClick.emit(event);
    }
  }
}
