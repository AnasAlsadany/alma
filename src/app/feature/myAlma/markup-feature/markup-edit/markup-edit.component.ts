import { Component, inject, computed } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import type { MarkupEditType } from '@markup-feature/models';
import { FlightFormComponent } from './forms/flight/flight-form.component';
import { HotelFormComponent } from './forms/hotel/hotel-form.component';
import { CabFormComponent } from './forms/cab/cab-form.component';
import { TrainFormComponent } from './forms/train/train-form.component';
import { CruiseFormComponent } from './forms/cruise/cruise-form.component';
import { HolidaysFormComponent } from './forms/holidays/holidays-form.component';
import { InsuranceFormComponent } from './forms/insurance/insurance-form.component';
import { ExcursionFormComponent } from './forms/excursion/excursion-form.component';
import { VisaFormComponent } from './forms/visa/visa-form.component';
import { EsimFormComponent } from './forms/esim/esim-form.component';

@Component({
  selector: 'app-markup-edit',
  standalone: true,
  imports: [FlightFormComponent, HotelFormComponent, CabFormComponent, TrainFormComponent, CruiseFormComponent, HolidaysFormComponent, InsuranceFormComponent, ExcursionFormComponent, VisaFormComponent, EsimFormComponent],
  templateUrl: './markup-edit.component.html',
  styleUrl: './markup-edit.component.css',
})
export class MarkupEditComponent {
  private readonly route = inject(ActivatedRoute);

  private readonly params$ = this.route.params.pipe(
    map((p) => ({ type: (p['type'] ?? 'flight') as MarkupEditType, id: p['id'] as string | undefined }))
  );
  readonly params = toSignal(this.params$, { initialValue: { type: 'flight' as MarkupEditType, id: undefined as string | undefined } });

  readonly editType = computed(() => this.params().type);
  readonly editId = computed(() => this.params().id);
}
