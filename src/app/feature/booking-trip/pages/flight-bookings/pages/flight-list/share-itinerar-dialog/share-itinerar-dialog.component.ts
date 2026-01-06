import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { InputTextComponent } from '../../../../../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { CustomBtnComponent } from '../../../../../../../shared/components/button/custom-btn/custom-btn.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-share-itinerar-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputTextComponent, TextareaInputComponent, CustomBtnComponent, TranslateModule],
  templateUrl: './share-itinerar-dialog.component.html',
  styleUrls: ['./share-itinerar-dialog.component.css']
})
export class ShareItinerarDialogComponent {
  @Output() closeDialog = new EventEmitter<void>();

  preferencesForm = new FormBuilder().group({
    fromEmail: [''],
    toEmails: [''],
    message: ['']
  });

  onCancel(): void {
    this.closeDialog.emit();
  }

  onSend(): void {
    // TODO: implement actual send logic (call API or email service)
    console.log('Send share', this.preferencesForm.value);
    this.closeDialog.emit();
  }
}
