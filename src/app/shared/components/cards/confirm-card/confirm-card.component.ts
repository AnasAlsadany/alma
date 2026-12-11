import { Component, HostListener, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-card',
  imports: [CommonModule],
  templateUrl: './confirm-card.component.html',
  styleUrl: './confirm-card.component.css'
})
export class ConfirmCardComponent {
  @Input() icon: string = '';
  @Input() title: string = '';
  @Input() description: string = '';
  @Input() showBackdrop: boolean = false;
  @Input() backdropOpacity: number = 0.2;
  @Input() showActions: boolean = true;
  @Input() confirmText: string = 'Confirm';
  @Input() cancelText: string = 'Cancel';
  @Input() confirmClass: string = 'btn-danger';
  @Input() cancelClass: string = 'btn-secondary';
  @Output() backdropClick = new EventEmitter<void>();
  @Output() confirmClick = new EventEmitter<void>();
  @Output() cancelClick = new EventEmitter<void>();

  onBackdropClick() {
    this.backdropClick.emit();
  }

  onConfirm() {
    this.confirmClick.emit();
  }

  onCancel() {
    this.cancelClick.emit();
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.showBackdrop) {
      this.cancelClick.emit();
    }
  }
}
