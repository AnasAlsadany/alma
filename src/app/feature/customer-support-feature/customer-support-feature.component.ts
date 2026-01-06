import { Component, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CustomerSupport } from 'shared/components/invoice-shared/invoice-shared.component';
import { PageHeadComponent } from 'shared/components/page-head/page-head.component';

@Component({
  selector: 'app-customer-support-feature',
  imports: [TranslateModule, PageHeadComponent],
  templateUrl: './customer-support-feature.component.html',
  styleUrl: './customer-support-feature.component.css',
})
export class CustomerSupportFeatureComponent {

  generalInformation = signal<any>({
    tmcName: 'Alma Travel',
    tmcAddress: '2786 Prince Saud AI Faisal, AI Khalidiyyah',
    email: 'roshnalmatravel.com',
    contactNo: '+97759543437',
    contactPerson1: 'Hassan Shafiq , +97759543437',
    contactPerson2: 'Harold, +97753293717',
    workingDays: '24*7',
    address: '2786 Prince Saud AI Faisal, AI Khalidiyyah',
  });

  escalation = signal<any>({
    email: 'Amjadalmatravel.co',
    contactNo: '+97753293717',
    contactPerson: 'Harold, +97753293717',
    workingDays: '24*7',
    address: '2786 Prince Saud AI Faisal, AI Khalidiyyah',
  });

  
}
