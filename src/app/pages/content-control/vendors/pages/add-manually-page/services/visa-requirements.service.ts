import { inject, Injectable } from '@angular/core';
import {
  BUSINESS_VISA_REQUIREMENTS,
  VISITOR_VISA_REQUIREMENTS,
} from '../constants/visa.constants';
import { AddManuallyFormFactory } from '../factories/add-manually-form.factory';
import type { VisaGroup } from '../interfaces/add-manually.interfaces';
import { resetFormArray } from '../utils/form-array.utils';

@Injectable({ providedIn: 'root' })
export class VisaRequirementsService {
  private readonly factory = inject(AddManuallyFormFactory);

  /** Rebuilds the visaRequirements FormArray based on the selected visa type. */
  syncRequirements(visaGroup: VisaGroup, visaType: string): void {
    const configs =
      visaType === 'business'
        ? BUSINESS_VISA_REQUIREMENTS
        : VISITOR_VISA_REQUIREMENTS;

    const controls = configs.map(({ key, labelKey }) =>
      this.factory.buildVisaRequirementRow(key, labelKey)
    );

    resetFormArray(visaGroup.controls.visaRequirements, controls);
  }
}
