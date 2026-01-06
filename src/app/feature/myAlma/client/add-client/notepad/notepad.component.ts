import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-notepad',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule , TranslateModule, SelectInputComponent, InputTextComponent],
  templateUrl: './notepad.component.html',
  styleUrls: ['../add-client.component.css', './notepad.component.css']
})
export class NotepadComponent implements OnInit {
  @Input() form?: FormGroup;
  @Input() submitted: boolean = false;

  notepadForm: FormGroup;
  notepadForms: FormGroup[] = [];

  constructor(private fb: FormBuilder) {
    this.notepadForm = this.fb.group({
      selectedModule: ['', []],
      gdcCode: ['', []]
    });
  }

  titleOptions: SelectOption[] = [
    { value: 'employee calendar', label: 'employee calendar' },
    { value: 'client calendar', label: 'client calendar' },
    { value: 'booking calendar', label: 'booking calendar' },
    { value: 'time off calendar', label: 'time off calendar' }
  ];

  ngOnInit() {
    // Component initialization
  }

  addNotepad() {
    const notepadForm = this.fb.group({
      selectedModule: ['', []],
      gdcCode: ['', []]
    });

    this.notepadForms.push(notepadForm);
  }

  removeNotepad(index: number) {
    this.notepadForms.splice(index, 1);
  }

  // Helper methods for form validation
  isFieldInvalid(fieldName: string): boolean {
    if (!this.form) return false;
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched || this.submitted));
  }

  getFieldError(fieldName: string): string {
    if (!this.form) return '';
    const field = this.form.get(fieldName);
    if (field && field.errors && (field.dirty || field.touched || this.submitted)) {
      if (field.errors['required']) {
        return 'FIELD_REQUIRED';
      }
      if (field.errors['email']) {
        return 'INVALID_EMAIL';
      }
      if (field.errors['min']) {
        return 'MIN_VALUE_ERROR';
      }
      if (field.errors['minlength']) {
        return 'MIN_LENGTH_ERROR';
      }
      if (field.errors['maxlength']) {
        return 'MAX_LENGTH_ERROR';
      }
      if (field.errors['pattern']) {
        return 'INVALID_FORMAT';
      }
    }
    return '';
  }
}
