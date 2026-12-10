import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ClientDetails, CorporateDetails } from '../../../../../config/client-details.interface';
import { GlobalService } from '../../../../../core/services/global.service';
@Component({
  selector: 'app-corporate-details',
  imports: [
    CommonModule,
    TranslateModule,
  ],
  templateUrl: './corporate-details.component.html',
  styleUrls: ['./corporate-details.component.css' , '../client-details.component.css']
})
export class CorporateDetailsComponent {

  @Input() clientDetails!: CorporateDetails;
  @Input() countries!: any[];
  constructor(private globalService: GlobalService) {}


  ngOnInit() {
    this.globalService.getCountries().subscribe((data: any)=>{
      this.countries = data.data;
    })
  }




  getCountryName(countryId: number): string {
    return this.countries.find((country: any) => country.id === countryId)?.name || '';
  }
}
