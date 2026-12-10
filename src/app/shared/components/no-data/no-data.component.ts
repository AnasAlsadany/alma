import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CustomBtnComponent } from "../button/custom-btn/custom-btn.component";
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-no-data',
  standalone: true,
  imports: [CustomBtnComponent, CommonModule],
  templateUrl: './no-data.component.html',
  styleUrl: './no-data.component.css'
})
export class NoDataComponent {

  constructor() {}

  @Input() title = '';
  @Input() desc = '';
  @Input() isBtn: boolean = true;
  @Input() btnVariant: 'primary' | 'secondary' | 'danger' | 'success' | 'active' | 'custom' = 'primary';
  @Input() btnPadding = '13px 14px';
  @Input() btnText = 'Add';
  @Input() btnFontSize = '14px';
  @Input() btnBorderRadius = '6px';
  @Input() btnFontWeight = '500';
  @Input() icon = 'fas fa-plus';
  @Input() svgContent: string = '';
  @Input() svgComponent: any = null;
  @Input() isBtn2: boolean = false;
  @Input() btnVariant2: 'primary' | 'secondary' | 'danger' | 'success' | 'active' | 'custom' = 'primary';
  @Input() btnPadding2 = '13px 14px';
  @Input() btnText2 = 'Add';
  @Input() btnFontSize2 = '14px';
  @Input() btnBorderRadius2 = '6px';
  @Input() btnFontWeight2 = '500';
  @Input() icon2 = 'fas fa-plus';
  @Output() buttonClick = new EventEmitter<void>();
  @Output() buttonClick2 = new EventEmitter<void>();
  onButtonClick() {
    this.buttonClick.emit();
  }
  onButtonClick2() {
    this.buttonClick2.emit();
  }
}
