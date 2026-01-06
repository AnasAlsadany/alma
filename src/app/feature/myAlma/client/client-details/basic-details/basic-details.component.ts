import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ClientDetails } from '../../../../../config/client-details.interface';

@Component({
  selector: 'app-basic-details',
  imports: [
    CommonModule,
    TranslateModule,
  ],
  templateUrl: './basic-details.component.html',
  styleUrls: ['../client-details.component.css' , './basic-details.component.css']
})
export class BasicDetailsComponent {

  @Input() clientDetails!: ClientDetails;

}
