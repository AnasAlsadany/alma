import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent, TextareaInputComponent } from 'shared/components/inputs';

@Component({
  selector: 'app-restrict-sectors',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    TextareaInputComponent
  ],
  templateUrl: './restrict-sectors.component.html',
  styleUrl: './restrict-sectors.component.css'
})
export class RestrictSectorsComponent implements OnInit, OnChanges {
  @Input() open: boolean = false;
  @Input() editingItem: any = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  private fb = inject(FormBuilder);

  restrictForm!: FormGroup;
  onlyWithinSector: boolean = true;

  ngOnInit(): void {
    this.createForm();
    if (this.editingItem) {
      this.loadEditingData();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['open'] && this.open && this.editingItem) {
      this.loadEditingData();
    } else if (changes['open'] && this.open && !this.editingItem) {
      this.restrictForm.reset();
      this.onlyWithinSector = true;
    }
  }

  createForm(): void {
    this.restrictForm = this.fb.group({
      from: ['', Validators.required],
      to: ['', Validators.required],
      reason: ['']
    });
  }

  loadEditingData(): void {
    if (this.editingItem) {
      // Parse sector name (format: "From - To")
      const parts = this.editingItem.name ? this.editingItem.name.split(' - ') : [];
      this.restrictForm.patchValue({
        from: this.editingItem.from || (parts.length > 0 ? parts[0] : ''),
        to: this.editingItem.to || (parts.length > 1 ? parts[1] : ''),
        reason: this.editingItem.reason || ''
      });
      this.onlyWithinSector = this.editingItem.onlyWithinSector !== undefined ? this.editingItem.onlyWithinSector : true;
    }
  }

  onClose(): void {
    this.restrictForm.reset();
    this.onlyWithinSector = true;
    this.close.emit();
  }

  onBackdropClick(): void {
    this.onClose();
  }

  onToggleOnlyWithin(): void {
    this.onlyWithinSector = !this.onlyWithinSector;
  }

  onSubmit(): void {
    if (this.restrictForm.valid) {
      const formData = {
        ...this.restrictForm.value,
        onlyWithinSector: this.onlyWithinSector
      };
      this.save.emit(formData);
      this.onClose();
    } else {
      this.restrictForm.markAllAsTouched();
    }
  }
}
