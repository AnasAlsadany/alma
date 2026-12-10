import { inject, Injectable } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import type {
  AddManuallyForm,
  CabRowGroup,
  FlightRowGroup,
  HotelGroup,
  HotelRoomGroup,
  OfferGroup,
  VisaPlanGroup,
  VisaRequirementGroup,
} from '../interfaces/add-manually.interfaces';

@Injectable({ providedIn: 'root' })
export class AddManuallyFormFactory {
  private readonly fb = inject(FormBuilder);

  /** Builds and returns the complete typed root form. */
  create(): AddManuallyForm {
    const nn = this.fb.nonNullable;
    return nn.group({
      basicDetails: nn.group({
        serviceType:          ['', Validators.required],
        title:                ['', Validators.required],
        description:          ['', Validators.required],
        importantInformation: [''],
        eVisaProcess:         [''],
      }),
      flightRows: this.fb.array<FlightRowGroup>([this.buildFlightRow()]),
      hotel: nn.group({
        rating: [0],
        rooms:  this.fb.array<HotelRoomGroup>([this.buildHotelRoomRow()]),
        address: nn.group({
          streetName: [''],
          district:   [''],
          cityName:   [''],
          postalCode: [''],
          country:    [''],
        }),
        offers: this.fb.array<OfferGroup>([this.buildOfferRow()]),
      }) as HotelGroup,
      cabRows:    this.fb.array<CabRowGroup>([this.buildCabRow()]),
      cruise: nn.group({
        cruiseName:        [''],
        cruiseDestination: [''],
        cruiseDuration:    [''],
      }),
      holiday: nn.group({
        packageName:       [''],
        includingServices: [''],
        holidayDuration:   [''],
        departure:         [''],
        arrival:           [''],
      }),
      excursion: nn.group({
        excursionType:     [''],
        excursionDuration: [''],
        activityType:      [''],
      }),
      visa: nn.group({
        visaCountry:      [''],
        visaDuration:     [''],
        visaType:         [''],
        visaPlans:        this.fb.array<VisaPlanGroup>([this.buildVisaPlanRow()]),
        visaRequirements: this.fb.array<VisaRequirementGroup>([]),
      }),
    }) as unknown as AddManuallyForm;
  }

  buildFlightRow(): FlightRowGroup {
    return this.fb.nonNullable.group({
      flightType:       '',
      airlines:         '',
      cabinClass:       '',
      date:             '',
      duration:         '',
      departureAirport: '',
      arrivalAirport:   '',
    }) as FlightRowGroup;
  }

  buildHotelRoomRow(): HotelRoomGroup {
    return this.fb.nonNullable.group({
      roomType:  '',
      price:     '',
      amenities: '',
    }) as HotelRoomGroup;
  }

  buildOfferRow(): OfferGroup {
    return this.fb.nonNullable.group({
      discount:  '',
      duration:  '',
      corporate: '',
      tripFor:   '',
    }) as OfferGroup;
  }

  buildCabRow(): CabRowGroup {
    return this.fb.nonNullable.group({
      vehicleType:     '',
      seatingCapacity: '',
      fuelType:        '',
      pickUpLocation:  '',
      dropOffLocation: '',
    }) as CabRowGroup;
  }

  buildVisaPlanRow(): VisaPlanGroup {
    return this.fb.nonNullable.group({
      entryType:       'multi',
      planName:        '',
      planSubtitle:    '',
      planPrice:       '',
      planDescription: '',
    }) as VisaPlanGroup;
  }

  buildVisaRequirementRow(key: string, labelKey: string): VisaRequirementGroup {
    return this.fb.nonNullable.group({
      key:      key,
      labelKey: labelKey,
      checked:  false,
      uploadBy: '',
    }) as unknown as VisaRequirementGroup;
  }
}
