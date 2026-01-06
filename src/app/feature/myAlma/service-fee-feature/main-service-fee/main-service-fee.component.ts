import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { TranslateModule } from '@ngx-translate/core';
import { CustomTableComponent } from '../../../../shared/components/tables/custom-table/custom-table.component';
import { ClientService } from '../../client/services/client.service';
import { ServiceFeeFeatureService, ServiceFee } from '../service-fee-feature.service';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { Router } from '@angular/router';

interface Corporate {
  id: string;
  name: string;
}

@Component({
  selector: 'app-main-service-fee',
  imports: [CommonModule, FormsModule, PageHeadComponent, TranslateModule, CustomTableComponent],
  templateUrl: './main-service-fee.component.html',
  styleUrl: './main-service-fee.component.css'
})
export class MainServiceFeeComponent implements OnInit, OnDestroy {
  selectedCorporate: Corporate | null = null;
  searchTerm: string = '';
  activeServiceTab: string = 'FLIGHT';

  corporates: Corporate[] = [

  ];

  serviceTabs: string[] = [
    'FLIGHT', 'HOTEL', 'CAB', 'TRAIN', 'CRUISE',
    'HOLIDAYS', 'VISA', 'INSURANCE', 'ESIM', 'EXCURSION'
  ];

  // Mapping from translation keys to service type names
  private serviceTypeMapping: { [key: string]: string } = {
    'FLIGHT': 'Flight',
    'HOTEL': 'Hotel',
    'CAB': 'Cab',
    'TRAIN': 'Train',
    'CRUISE': 'Cruise',
    'HOLIDAYS': 'Holidays',
    'VISA': 'Visa',
    'INSURANCE': 'Insurance',
    'ESIM': 'eSim',
    'EXCURSION': 'Excursion'
  };

  // Service Fee Data Arrays
  flightDefaultFees: ServiceFee[] = [];
  flightExceptionFees: ServiceFee[] = [];
  hotelDefaultFees: ServiceFee[] = [];
  hotelExceptionFees: ServiceFee[] = [];
  cabDefaultFees: ServiceFee[] = [];
  cabExceptionFees: ServiceFee[] = [];
  trainDefaultFees: ServiceFee[] = [];
  trainExceptionFees: ServiceFee[] = [];
  cruiseDefaultFees: ServiceFee[] = [];
  cruiseExceptionFees: ServiceFee[] = [];
  holidaysDefaultFees: ServiceFee[] = [];
  holidaysExceptionFees: ServiceFee[] = [];
  visaDefaultFees: ServiceFee[] = [];
  visaExceptionFees: ServiceFee[] = [];
  insuranceDefaultFees: ServiceFee[] = [];
  insuranceExceptionFees: ServiceFee[] = [];
  esimDefaultFees: ServiceFee[] = [];
  esimExceptionFees: ServiceFee[] = [];
  excursionDefaultFees: ServiceFee[] = [];
  excursionExceptionFees: ServiceFee[] = [];

  // Service-specific table column configurations
  flightTableColumns: any[] = [
    { key: 'tripType', label: 'TRIP_TYPE', sortable: true },
    { key: 'class', label: 'CLASS', sortable: true },
    { key: 'mode', label: 'MODE', sortable: true },
    { key: 'ruleType', label: 'RULE_TYPE', sortable: true },
    { key: 'feeType', label: 'FEE_TYPE', sortable: true },
    { key: 'amount', label: 'AMOUNT', sortable: true }
  ];

  hotelTableColumns: any[] = [
    { key: 'cities', label: 'CITIES', sortable: true },
    { key: 'mode', label: 'MODE', sortable: true },
    { key: 'ruleType', label: 'RULE_TYPE', sortable: true },
    { key: 'serviceFee', label: 'SERVICE_FEE', sortable: true },
    { key: 'cancellationFee', label: 'CANCELLATION_FEE', sortable: true },
    { key: 'appliedOn', label: 'APPLIED_ON', sortable: true }
  ];

  cabTableColumns: any[] = [
    { key: 'cities', label: 'CITIES', sortable: true },
    { key: 'mode', label: 'MODE', sortable: true },
    { key: 'ruleType', label: 'RULE_TYPE', sortable: true },
    { key: 'bookingFee', label: 'BOOKING_FEE', sortable: true },
    { key: 'cancellationFee', label: 'CANCELLATION_FEE', sortable: true },
    { key: 'serviceFee', label: 'SERVICE_FEE', sortable: true }
  ];

  trainTableColumns: any[] = [
    { key: 'country', label: 'COUNTRY', sortable: true },
    { key: 'mode', label: 'MODE', sortable: true },
    { key: 'ruleType', label: 'RULE_TYPE', sortable: true },
    { key: 'class', label: 'CLASS', sortable: true },
    { key: 'bookingFee', label: 'BOOKING_FEE', sortable: true },
    { key: 'cancellationFee', label: 'CANCELLATION_FEE', sortable: true }
  ];

  cruiseTableColumns: any[] = [
    { key: 'duration', label: 'DURATION', sortable: true },
    { key: 'mode', label: 'MODE', sortable: true },
    { key: 'ruleType', label: 'RULE_TYPE', sortable: true },
    { key: 'roomCategory', label: 'ROOM_CATEGORY', sortable: true },
    { key: 'bookingFee', label: 'BOOKING_FEE', sortable: true },
    { key: 'cancellationFee', label: 'CANCELLATION_FEE', sortable: true }
  ];

  holidaysTableColumns: any[] = [
    { key: 'roomCategory', label: 'ROOM_CATEGORY', sortable: true },
    { key: 'duration', label: 'DURATION', sortable: true },
    { key: 'mode', label: 'MODE', sortable: true },
    { key: 'ruleType', label: 'RULE_TYPE', sortable: true },
    { key: 'bookingFee', label: 'BOOKING_FEE', sortable: true },
    { key: 'cancellationFee', label: 'CANCELLATION_FEE', sortable: true }
  ];

  visaTableColumns: any[] = [
    { key: 'country', label: 'COUNTRY', sortable: true },
    { key: 'mode', label: 'MODE', sortable: true },
    { key: 'ruleType', label: 'RULE_TYPE', sortable: true },
    { key: 'bookingFee', label: 'BOOKING_FEE', sortable: true },
    { key: 'cancellationFee', label: 'CANCELLATION_FEE', sortable: true }
  ];

  insuranceTableColumns: any[] = [
    { key: 'insuranceType', label: 'INSURANCE_TYPE', sortable: true },
    { key: 'mode', label: 'MODE', sortable: true },
    { key: 'ruleType', label: 'RULE_TYPE', sortable: true },
    { key: 'bookingFee', label: 'BOOKING_FEE', sortable: true },
    { key: 'cancellationFee', label: 'CANCELLATION_FEE', sortable: true }
  ];

  esimTableColumns: any[] = [
    { key: 'coverageType', label: 'COVERAGE_TYPE', sortable: true },
    { key: 'dataType', label: 'DATA_TYPE', sortable: true },
    { key: 'mode', label: 'MODE', sortable: true },
    { key: 'ruleType', label: 'RULE_TYPE', sortable: true },
    { key: 'bookingFee', label: 'BOOKING_FEE', sortable: true },
    { key: 'cancellationFee', label: 'CANCELLATION_FEE', sortable: true }
  ];

  excursionTableColumns: any[] = [
    { key: 'excursionType', label: 'EXCURSION_TYPE', sortable: true },
    { key: 'duration', label: 'DURATION', sortable: true },
    { key: 'mode', label: 'MODE', sortable: true },
    { key: 'ruleType', label: 'RULE_TYPE', sortable: true },
    { key: 'bookingFee', label: 'BOOKING_FEE', sortable: true },
    { key: 'cancellationFee', label: 'CANCELLATION_FEE', sortable: true }
  ];

  tableActions: any[] = [
    {
      icon: 'edit',
      label: '',
      action: (row: any) => this.onEditFee(row)
    },
    {
      icon: 'delete',
      label: '',
      action: (row: any) => this.onDeleteFee(row)
    }
  ];

  tableConfig: any = {
    showSearch: false,
    showPagination: false,
    pageSize: 10,
    showBulkActions: false,
    sortable: true,
    showPageSizeSelector: false,
    showRowSelection: false,
  };



  filteredCorporates: any[] = [];
  private searchSubject = new Subject<string>();
  private searchSubscription?: Subscription;

  constructor(
    private corporateService: ClientService,
    private serviceFeeService: ServiceFeeFeatureService,
    private router: Router
  ) {}



  ngOnInit() {
    this.loadCorporates();
    this.loadServiceFees();

    // Set up debounced search
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(300), // Wait 300ms after user stops typing
      distinctUntilChanged(), // Only emit if the value has changed
      switchMap(searchTerm => {
        if (searchTerm.trim() === '') {
          return this.corporateService.getAllCorporates(1, 50);
        } else {
          return this.corporateService.getAllCorporates(1, 50, { name: searchTerm });
        }
      })
    ).subscribe((response) => {
      this.filteredCorporates = response.data.map((corporate) => ({
        id: corporate.id.toString(),
        name: corporate.name
      }));
    });
  }

  onSearch() {
    this.searchSubject.next(this.searchTerm);
  }

  loadCorporates() {
    this.corporateService.getAllCorporates(1, 50).subscribe((response) => {
      this.corporates = response.data.map((corporate) => ({
        id: corporate.id.toString(),
        name: corporate.name
      }));
      this.filteredCorporates = [...this.corporates];

      // Select the first corporate by default to show data
      if (this.corporates.length > 0 && !this.selectedCorporate) {
        this.selectCorporate(this.corporates[0]);
      }
    });
  }

  selectCorporate(corporate: Corporate) {
    this.selectedCorporate = corporate;
    this.loadServiceFees();
  }

  selectServiceTab(tab: string) {
    this.activeServiceTab = tab;
  }

  loadServiceFees() {
    if (this.selectedCorporate) {
      // Load all service fees for the selected corporate
      this.loadFlightServiceFees();
      this.loadHotelServiceFees();
      this.loadCabServiceFees();
      this.loadTrainServiceFees();
      this.loadCruiseServiceFees();
      this.loadHolidaysServiceFees();
      this.loadVisaServiceFees();
      this.loadInsuranceServiceFees();
      this.loadESimServiceFees();
      this.loadExcursionServiceFees();
    } else {
      // Clear all data when no corporate is selected
      this.clearAllServiceFees();
    }
  }

  clearAllServiceFees() {
    this.flightDefaultFees = [];
    this.flightExceptionFees = [];
    this.hotelDefaultFees = [];
    this.hotelExceptionFees = [];
    this.cabDefaultFees = [];
    this.cabExceptionFees = [];
    this.trainDefaultFees = [];
    this.trainExceptionFees = [];
    this.cruiseDefaultFees = [];
    this.cruiseExceptionFees = [];
    this.holidaysDefaultFees = [];
    this.holidaysExceptionFees = [];
    this.visaDefaultFees = [];
    this.visaExceptionFees = [];
    this.insuranceDefaultFees = [];
    this.insuranceExceptionFees = [];
    this.esimDefaultFees = [];
    this.esimExceptionFees = [];
    this.excursionDefaultFees = [];
    this.excursionExceptionFees = [];
  }

  loadFlightServiceFees() {
    if (this.selectedCorporate) {
      this.serviceFeeService.getDefaultServiceFees(this.selectedCorporate.id, 'Flight').subscribe((fees) => {
        this.flightDefaultFees = fees;
      });
      this.serviceFeeService.getExceptionServiceFees(this.selectedCorporate.id, 'Flight').subscribe((fees) => {
        this.flightExceptionFees = fees;
      });
    }
  }

  loadHotelServiceFees() {
    if (this.selectedCorporate) {
      this.serviceFeeService.getDefaultServiceFees(this.selectedCorporate.id, 'Hotel').subscribe((fees) => {
        this.hotelDefaultFees = fees;
      });
      this.serviceFeeService.getExceptionServiceFees(this.selectedCorporate.id, 'Hotel').subscribe((fees) => {
        this.hotelExceptionFees = fees;
      });
    }
  }

  loadCabServiceFees() {
    if (this.selectedCorporate) {
      this.serviceFeeService.getDefaultServiceFees(this.selectedCorporate.id, 'Cab').subscribe((fees) => {
        this.cabDefaultFees = fees;
      });
      this.serviceFeeService.getExceptionServiceFees(this.selectedCorporate.id, 'Cab').subscribe((fees) => {
        this.cabExceptionFees = fees;
      });
    }
  }

  loadTrainServiceFees() {
    if (this.selectedCorporate) {
      this.serviceFeeService.getDefaultServiceFees(this.selectedCorporate.id, 'Train').subscribe((fees) => {
        this.trainDefaultFees = fees;
      });
      this.serviceFeeService.getExceptionServiceFees(this.selectedCorporate.id, 'Train').subscribe((fees) => {
        this.trainExceptionFees = fees;
      });
    }
  }

  loadCruiseServiceFees() {
    if (this.selectedCorporate) {
      this.serviceFeeService.getDefaultServiceFees(this.selectedCorporate.id, 'Cruise').subscribe((fees) => {
        this.cruiseDefaultFees = fees;
      });
      this.serviceFeeService.getExceptionServiceFees(this.selectedCorporate.id, 'Cruise').subscribe((fees) => {
        this.cruiseExceptionFees = fees;
      });
    }
  }

  loadHolidaysServiceFees() {
    if (this.selectedCorporate) {
      this.serviceFeeService.getDefaultServiceFees(this.selectedCorporate.id, 'Holidays').subscribe((fees) => {
        this.holidaysDefaultFees = fees;
      });
      this.serviceFeeService.getExceptionServiceFees(this.selectedCorporate.id, 'Holidays').subscribe((fees) => {
        this.holidaysExceptionFees = fees;
      });
    }
  }

  loadVisaServiceFees() {
    if (this.selectedCorporate) {
      this.serviceFeeService.getDefaultServiceFees(this.selectedCorporate.id, 'Visa').subscribe((fees) => {
        this.visaDefaultFees = fees;
      });
      this.serviceFeeService.getExceptionServiceFees(this.selectedCorporate.id, 'Visa').subscribe((fees) => {
        this.visaExceptionFees = fees;
      });
    }
  }

  loadInsuranceServiceFees() {
    if (this.selectedCorporate) {
      this.serviceFeeService.getDefaultServiceFees(this.selectedCorporate.id, 'Insurance').subscribe((fees) => {
        this.insuranceDefaultFees = fees;
      });
      this.serviceFeeService.getExceptionServiceFees(this.selectedCorporate.id, 'Insurance').subscribe((fees) => {
        this.insuranceExceptionFees = fees;
      });
    }
  }

  loadESimServiceFees() {
    if (this.selectedCorporate) {
      this.serviceFeeService.getDefaultServiceFees(this.selectedCorporate.id, 'eSim').subscribe((fees) => {
        this.esimDefaultFees = fees;
      });
      this.serviceFeeService.getExceptionServiceFees(this.selectedCorporate.id, 'eSim').subscribe((fees) => {
        this.esimExceptionFees = fees;
      });
    }
  }

  loadExcursionServiceFees() {
    if (this.selectedCorporate) {
      this.serviceFeeService.getDefaultServiceFees(this.selectedCorporate.id, 'Excursion').subscribe((fees) => {
        this.excursionDefaultFees = fees;
      });
      this.serviceFeeService.getExceptionServiceFees(this.selectedCorporate.id, 'Excursion').subscribe((fees) => {
        this.excursionExceptionFees = fees;
      });
    }
  }

  onEditFee(fee: ServiceFee) {
    const serviceType = this.getServiceTypeFromFee(fee);

    this.router.navigate(['/alma/service-fee-edit', serviceType, fee.id]);
  }

  getServiceTypeFromFee(fee: ServiceFee): string {
    // Map service type to route parameter
    const serviceTypeMapping: { [key: string]: string } = {
      'Flight': 'flight',
      'Hotel': 'hotel',
      'Cab': 'cab',
      'Train': 'train',
      'Cruise': 'cruise',
      'Holidays': 'holidays',
      'Visa': 'visa',
      'Insurance': 'insurance',
      'eSim': 'esim',
      'Excursion': 'excursion'
    };

    return serviceTypeMapping[fee.serviceType] || 'flight';
  }

  onDeleteFee(fee: ServiceFee) {
    // TODO: Implement delete fee functionality
  }




  ngOnDestroy() {
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
    this.searchSubject.complete();
  }
}
