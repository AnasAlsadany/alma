import { Component } from '@angular/core';
import { AddClassificationComponent } from "../../../feature/classification/add-classification/add-classification.component";
import { TermsConditionsFeatureComponent } from "../../../feature/privacy-policy/terms-conditions/terms-conditions.component";

@Component({
  selector: 'app-terms-conditions',
  imports: [ TermsConditionsFeatureComponent],
  templateUrl: './terms-conditions.component.html',
  styleUrl: './terms-conditions.component.css'
})
export class TermsConditionsComponent {

}
