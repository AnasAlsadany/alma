import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextComponent } from 'shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import { COUNTRY_OPTIONS } from '../../constants/country.constants';
import {
  CORPORATE_OPTIONS,
  TRIP_FOR_OPTIONS,
} from '../../constants/corporate.constants';
import { AddManuallyFormFactory } from '../../factories/add-manually-form.factory';
import type { HotelGroup } from '../../interfaces/add-manually.interfaces';

@Component({
  selector: 'app-hotel-section',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
  ],
  templateUrl: './hotel-section.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HotelSectionComponent {
  private readonly factory = inject(AddManuallyFormFactory);

  readonly group = input.required<HotelGroup>();

  readonly stars          = [1, 2, 3, 4, 5] as const;
  readonly countryOptions   = COUNTRY_OPTIONS;
  readonly corporateOptions = CORPORATE_OPTIONS;
  readonly tripForOptions   = TRIP_FOR_OPTIONS;

  setRating(value: number): void {
    this.group().controls.rating.setValue(value);
  }

  addRoom(): void {
    this.group().controls.rooms.push(this.factory.buildHotelRoomRow());
  }

  addOffer(): void {
    this.group().controls.offers.push(this.factory.buildOfferRow());
  }
}
