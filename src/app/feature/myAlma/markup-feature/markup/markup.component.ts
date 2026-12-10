import { Component, OnInit, inject, signal, computed, DestroyRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { CustomTableComponent } from '../../../../shared/components/tables/custom-table/custom-table.component';
import { TabsComponent } from '../../../booking-trip/shared/ui/tabs/tabs.component';
import { ClientService } from '../../client/services/client.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import type { MarkupConfig, MarkupRow } from '@markup-feature/models';

@Component({
  selector: 'app-markup',
  standalone: true,
  imports: [
    FormsModule,
    TranslateModule,
    PageHeadComponent,
    CustomBtnComponent,
    CustomTableComponent,
    TabsComponent,
  ],
  templateUrl: './markup.component.html',
  styleUrl: './markup.component.css',
})
export class MarkupComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly clientService = inject(ClientService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchSubject = new Subject<string>();

  readonly configName = signal('BrightPath Technologies');
  readonly searchTerm = signal('');
  readonly selectedConfig = signal<MarkupConfig | null>(null);
  readonly activeBookingTab = signal<string>('FLIGHT');
  readonly filteredCorporates = signal<{ id: string; name: string }[]>([]);

  readonly configs: MarkupConfig[] = [
    { id: '1', name: 'Default Markup' },
    { id: '2', name: 'All-Service Pricing Markup' },
    { id: '3', name: 'Platform-Wide Markup' },
    { id: '4', name: 'Combined Booking Markup' },
    { id: '5', name: 'BlueOrbit Travel Solutions' },
  ];

  readonly bookingTabs: string[] = [
    'FLIGHT', 'HOTEL', 'CAB', 'TRAIN', 'CRUISE', 'HOLIDAYS', 'VISA', 'INSURANCE', 'ESIM', 'EXCURSION', 'CORPORATE',
  ];

  private readonly flightTableData: MarkupRow[] = [
    { id: '1', tripType: 'Domestic', supplier: 'All', airlines: 'Kuwait Airways', fairClass: 'All', sector: 'JED-DEL', markup: 'SAR 0' },
    { id: '2', tripType: 'International', supplier: 'Amadeus', airlines: 'All', fairClass: 'Economy', sector: 'All', markup: 'SAR 20' },
  ];
  private readonly hotelTableData: MarkupRow[] = [
    { id: '1', supplier: 'ALL', city: 'Riyadh', sector: 'JED-DEL', markup: 'SAR 0' },
    { id: '2', supplier: 'Amadeus', city: 'All', sector: 'All', markup: 'SAR 20' },
  ];
  private readonly cabTableData: MarkupRow[] = [
    { id: '1', supplier: 'Amadeus', country: 'UK', sector: 'JED-DEL', markup: 'SAR 0' },
    { id: '2', supplier: 'Sabre', country: 'Saudi Arabia', sector: 'All', markup: 'SAR 20' },
  ];
  private readonly trainTableData: MarkupRow[] = [
    { id: '1', supplier: 'Rail Europe', country: 'UK', fairClass: 'All', sector: 'All', markup: 'SAR 0' },
    { id: '2', supplier: 'SAR', country: 'Saudi Arabia', fairClass: 'Economy', sector: 'All', markup: 'SAR 20' },
  ];
  private readonly cruiseTableData: MarkupRow[] = [
    { id: '1', supplier: 'Cellular At Sea', duration: '2 Days', roomCategory: 'Interior', sector: 'All', markup: 'SAR 0' },
    { id: '2', supplier: 'Cruise Ports', duration: '4 Days', roomCategory: 'All', sector: 'Miami-Bahamas', markup: 'SAR 20' },
  ];
  private readonly holidaysTableData: MarkupRow[] = [
    { id: '1', supplier: 'Cellular At Sea', duration: '2 Days', roomCategory: 'Interior', sector: 'All', markup: 'SAR 0' },
    { id: '2', supplier: 'Cruise Ports', duration: '4 Days', roomCategory: 'All', sector: 'Miami-Bahamas', markup: 'SAR 20' },
  ];
  private readonly insuranceTableData: MarkupRow[] = [
    { id: '1', supplier: 'Individual', sector: 'All', markup: 'SAR 0' },
    { id: '2', supplier: 'Family', sector: 'JED-DEL', markup: 'SAR 20' },
  ];
  private readonly excursionTableData: MarkupRow[] = [
    { id: '1', city: 'Riyadh', excursionType: 'All Service', duration: '2 Days', sector: 'All', supplier: 'All', markup: 'SAR 20' },
    { id: '2', city: 'All', excursionType: 'Movie', duration: '5 Days', sector: 'JED-DEL', supplier: 'All', markup: 'SAR 20' },
  ];
  private readonly visaTableData: MarkupRow[] = [
    { id: '1', country: 'UK', sector: 'All', supplier: 'All', markup: 'SAR 0' },
    { id: '2', country: 'Saudi Arabia', sector: 'All', supplier: 'All', markup: 'SAR 20' },
  ];
  private readonly esimTableData: MarkupRow[] = [
    { id: '1', category: 'Local', dataPlan: 'Data + Call Only', sector: 'All', supplier: 'All', markup: 'SAR 20' },
    { id: '2', category: 'Regional', dataPlan: 'Data Only', sector: 'JED-DEL', supplier: 'All', markup: 'SAR 20' },
  ];
  private readonly cabTableColumns: { key: string; label: string; sortable?: boolean }[] = [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'country', label: 'COUNTRY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ];
  private readonly trainTableColumns: { key: string; label: string; sortable?: boolean }[] = [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'country', label: 'COUNTRY', sortable: true },
    { key: 'fairClass', label: 'FAIR_CLASS', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ];
  private readonly cruiseTableColumns: { key: string; label: string; sortable?: boolean }[] = [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'duration', label: 'DURATION', sortable: true },
    { key: 'roomCategory', label: 'ROOM_CATEGORY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ];
  private readonly holidaysTableColumns: { key: string; label: string; sortable?: boolean }[] = [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'duration', label: 'DURATION', sortable: true },
    { key: 'roomCategory', label: 'ROOM_CATEGORY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ];
  private readonly insuranceTableColumns: { key: string; label: string; sortable?: boolean }[] = [
    { key: 'supplier', label: 'INSURANCE_TYPE', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ];
  private readonly excursionTableColumns: { key: string; label: string; sortable?: boolean }[] = [
    { key: 'city', label: 'CITY', sortable: true },
    { key: 'excursionType', label: 'EXCURSION_TYPE', sortable: true },
    { key: 'duration', label: 'DURATION', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ];
  private readonly visaTableColumns: { key: string; label: string; sortable?: boolean }[] = [
    { key: 'country', label: 'COUNTRY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ];
  private readonly esimTableColumns: { key: string; label: string; sortable?: boolean }[] = [
    { key: 'category', label: 'CATEGORY', sortable: true },
    { key: 'dataPlan', label: 'DATA_PLAN', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ];
  private readonly defaultTabData: MarkupRow[] = [
    { id: '1', supplier: 'All', sector: 'All', markup: 'SAR 0' },
  ];

  private readonly flightTableColumns: { key: string; label: string; sortable?: boolean }[] = [
    { key: 'tripType', label: 'TRIP_TYPE', sortable: true },
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'airlines', label: 'AIRLINES', sortable: true },
    { key: 'fairClass', label: 'FAIR_CLASS', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ];
  private readonly hotelTableColumns: { key: string; label: string; sortable?: boolean }[] = [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'city', label: 'CITY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ];
  private readonly defaultTableColumns: { key: string; label: string; sortable?: boolean }[] = [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ];

  readonly currentTableData = computed(() => {
    switch (this.activeBookingTab()) {
      case 'FLIGHT': return this.flightTableData;
      case 'HOTEL': return this.hotelTableData;
      case 'CAB': return this.cabTableData;
      case 'TRAIN': return this.trainTableData;
      case 'CRUISE': return this.cruiseTableData;
      case 'HOLIDAYS': return this.holidaysTableData;
      case 'INSURANCE': return this.insuranceTableData;
      case 'EXCURSION': return this.excursionTableData;
      case 'VISA': return this.visaTableData;
      case 'ESIM': return this.esimTableData;
      default: return this.defaultTabData;
    }
  });

  readonly currentTableColumns = computed(() => {
    switch (this.activeBookingTab()) {
      case 'FLIGHT': return this.flightTableColumns;
      case 'HOTEL': return this.hotelTableColumns;
      case 'CAB': return this.cabTableColumns;
      case 'TRAIN': return this.trainTableColumns;
      case 'CRUISE': return this.cruiseTableColumns;
      case 'HOLIDAYS': return this.holidaysTableColumns;
      case 'INSURANCE': return this.insuranceTableColumns;
      case 'EXCURSION': return this.excursionTableColumns;
      case 'VISA': return this.visaTableColumns;
      case 'ESIM': return this.esimTableColumns;
      default: return this.defaultTableColumns;
    }
  });

  readonly tableActions: { icon: string; label: string; action: (row: MarkupRow) => void }[] = [
    { icon: 'edit', label: '', action: (row) => this.onEditMarkup(row) },
    { icon: 'delete', label: '', action: (row) => this.onDeleteMarkup(row) },
  ];

  readonly tableConfig = {
    showSearch: false,
    showPagination: false,
    pageSize: 10,
    showBulkActions: false,
    sortable: true,
    showPageSizeSelector: false,
    showRowSelection: false,
  };

  ngOnInit(): void {
    this.destroyRef.onDestroy(() => this.searchSubject.complete());
    this.selectedConfig.set(this.configs[3] ?? null);

    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((term) =>
        term.trim() === ''
          ? this.clientService.getAllCorporates(1, 50)
          : this.clientService.getAllCorporates(1, 50, { name: term })
      ),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe((response) => {
      this.filteredCorporates.set((response?.data ?? []).map((c: { id?: number; name?: string }) => ({
        id: String(c.id ?? ''),
        name: c.name ?? '',
      })));
    });

    this.clientService.getAllCorporates(1, 50).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((response) => {
      this.filteredCorporates.set((response?.data ?? []).map((c: { id?: number; name?: string }) => ({
        id: String(c.id ?? ''),
        name: c.name ?? '',
      })));
    });
  }

  onSearch(value: string): void {
    this.searchTerm.set(value);
    this.searchSubject.next(value);
  }

  selectConfig(config: MarkupConfig): void {
    this.selectedConfig.set(config);
  }

  setActiveTab(tab: string): void {
    this.activeBookingTab.set(tab);
  }

  get activeTabBinding(): string {
    return this.activeBookingTab();
  }
  set activeTabBinding(v: string) {
    this.activeBookingTab.set(v);
  }

  onAddMarkup(): void {
    this.router.navigate(['/alma/markup/add']);
  }

  onEditMarkup(row: MarkupRow): void {
    const type = this.getEditRouteType(this.activeBookingTab());
    this.router.navigate(['/alma/markup/edit', type, row.id]);
  }

  private getEditRouteType(tab: string): string {
    const map: Record<string, string> = {
      FLIGHT: 'flight', HOTEL: 'hotel', CAB: 'cab', TRAIN: 'train', CRUISE: 'cruise',
      HOLIDAYS: 'holidays', VISA: 'visa', INSURANCE: 'insurance', ESIM: 'esim', EXCURSION: 'excursion', CORPORATE: 'corporate',
    };
    return map[tab] ?? 'flight';
  }

  onDeleteMarkup(_row: MarkupRow): void {}
}
