import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  inject,
  effect,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { distinctUntilChanged } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import type { VendorStatusFilter } from '../../state/vendors.state';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import {
  SelectInputComponent,
  type SelectOption,
} from 'shared/components/inputs/select-input/select-input.component';

@Component({
  selector: 'app-vendor-filter',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
  ],
  templateUrl: './vendor-filter.component.html',
  styleUrl: './vendor-filter.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VendorFilterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly translate = inject(TranslateService);

  readonly searchTerm = input<string>('');
  readonly statusFilter = input<VendorStatusFilter>('all');
  readonly searchPlaceholder = input<string>('');

  readonly searchChange = output<string>();
  readonly statusChange = output<VendorStatusFilter>();

  readonly form = signal<FormGroup | null>(null);

  readonly statusOptionKeys: { value: VendorStatusFilter; labelKey: string }[] = [
    { value: 'all', labelKey: 'VENDORS.FILTER_STATUS_ALL' },
    { value: 'active', labelKey: 'VENDORS.FILTER_STATUS_ACTIVE' },
    { value: 'inactive', labelKey: 'VENDORS.FILTER_STATUS_INACTIVE' },
  ];

  constructor() {
    const group = this.fb.nonNullable.group({
      status: this.fb.nonNullable.control<VendorStatusFilter>('all'),
      search: this.fb.nonNullable.control<string>(''),
    });
    this.form.set(group);

    effect(() => {
      const search = this.searchTerm();
      const status = this.statusFilter();
      const g = this.form();
      if (g) {
        g.patchValue(
          { search: search ?? '', status: status ?? 'all' },
          { emitEvent: false }
        );
      }
    });

    group.get('search')!.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe((search) => this.searchChange.emit(search));

    group.get('status')!.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe((status) => this.statusChange.emit(status));
  }

  getStatusSelectOptions(): SelectOption[] {
    return this.statusOptionKeys.map((opt) => ({
      value: opt.value,
      label: this.translate.instant(opt.labelKey),
    }));
  }
}
