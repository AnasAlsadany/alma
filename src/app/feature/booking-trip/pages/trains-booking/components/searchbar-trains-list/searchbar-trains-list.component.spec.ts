import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { SearchbarTrainsListComponent } from './searchbar-trains-list.component';
import { TrainOptionsFacade } from '../../services/state/train-options.facade';
import { TrainsSearchFacade } from '../../services/state/trains-search.facade';
import { TrainSearchCriteria } from '../../services/models/train.model';
import { SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';

/**
 * Specs for the current facade-driven component API (the component no
 * longer owns a reactive form / router navigation; criteria live in
 * `TrainsSearchFacade` and options in `TrainOptionsFacade`).
 */
class TrainOptionsFacadeStub {
  readonly tripTypes = signal([
    { value: 'one_way', label: 'One Way' },
    { value: 'round_trip', label: 'Round Trip' },
  ]);
  readonly cityOptions = signal<SelectOption[]>([
    { value: 1, label: 'Riyadh' },
    { value: 2, label: 'Jeddah' },
  ]);
  readonly classOptions = signal<SelectOption[]>([
    { value: 'economy', label: 'Economy' },
    { value: 'business', label: 'Business' },
  ]);

  getCityNameById(id: string | number | null): string {
    if (id === 1 || id === '1') return 'Riyadh';
    if (id === 2 || id === '2') return 'Jeddah';
    return '';
  }
}

class TrainsSearchFacadeStub {
  readonly criteria = signal<TrainSearchCriteria | null>(null);
}

describe('SearchbarTrainsListComponent', () => {
  let component: SearchbarTrainsListComponent;
  let fixture: ComponentFixture<SearchbarTrainsListComponent>;
  let optionsFacade: TrainOptionsFacadeStub;
  let searchFacade: TrainsSearchFacadeStub;

  beforeEach(async () => {
    optionsFacade = new TrainOptionsFacadeStub();
    searchFacade = new TrainsSearchFacadeStub();

    await TestBed.configureTestingModule({
      imports: [SearchbarTrainsListComponent, TranslateModule.forRoot()],
      providers: [
        { provide: TrainOptionsFacade, useValue: optionsFacade },
        { provide: TrainsSearchFacade, useValue: searchFacade },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchbarTrainsListComponent);
    component = fixture.componentInstance;
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize fields with default values', () => {
      expect(component.search_type).toBe('one_way');
      expect(component.from_city_id).toBeNull();
      expect(component.to_city_id).toBeNull();
      expect(component.departure_date).toBe('');
      expect(component.return_date).toBeNull();
      expect(component.travelClass).toBe('economy');
    });

    it('should expose facade options with lowercased trip type labels', () => {
      expect(component.tripTypeOptions()).toEqual([
        { value: 'one_way', label: 'one way' },
        { value: 'round_trip', label: 'round trip' },
      ]);
      expect(component.cityOptions()).toEqual([
        { value: 1, label: 'Riyadh' },
        { value: 2, label: 'Jeddah' },
      ]);
      expect(component.classOptions()).toEqual([
        { value: 'economy', label: 'Economy' },
        { value: 'business', label: 'Business' },
      ]);
    });
  });

  describe('Criteria Loading (ngOnInit)', () => {
    it('should keep defaults when the facade has no criteria', () => {
      component.ngOnInit();
      expect(component.search_type).toBe('one_way');
      expect(component.from_city_id).toBeNull();
      expect(component.travelClass).toBe('economy');
    });

    it('should apply criteria from the facade', () => {
      searchFacade.criteria.set({
        search_type: 'round_trip',
        from_city_id: 1,
        to_city_id: 2,
        departure_date: '2025-06-01',
        return_date: '2025-06-10',
        class: 'business',
      });

      component.ngOnInit();

      expect(component.search_type).toBe('round_trip');
      expect(component.from_city_id).toBe(1);
      expect(component.to_city_id).toBe(2);
      expect(component.departure_date).toBe('2025-06-01');
      expect(component.return_date).toBe('2025-06-10');
      expect(component.travelClass).toBe('business');
    });

    it('should prefer the layoutSearchType input over criteria search_type', () => {
      searchFacade.criteria.set({
        search_type: 'round_trip',
        from_city_id: 1,
        to_city_id: 2,
        departure_date: '2025-06-01',
        class: 'economy',
      });
      component.layoutSearchType = 'one_way';

      component.ngOnInit();

      expect(component.search_type).toBe('one_way');
    });

    it('should sync search_type when layoutSearchType changes', () => {
      component.layoutSearchType = 'round_trip';
      component.ngOnChanges({
        layoutSearchType: {
          currentValue: 'round_trip',
          previousValue: null,
          firstChange: true,
          isFirstChange: () => true,
        },
      });
      expect(component.search_type).toBe('round_trip');
    });
  });

  describe('Swap Functionality', () => {
    it('should swap from and to locations', () => {
      component.from_city_id = 1;
      component.to_city_id = 2;

      component.swap();

      expect(component.from_city_id).toBe(2);
      expect(component.to_city_id).toBe(1);
    });

    it('should swap even when one side is null', () => {
      component.from_city_id = 1;
      component.to_city_id = null;

      component.swap();

      expect(component.from_city_id as number | null).toBeNull();
      expect(component.to_city_id as number | null).toBe(1);
    });
  });

  describe('Date Formatting', () => {
    it('should format a valid date', () => {
      expect(component.getFormattedDateFull('2025-05-20')).toBe('Tue, 20 May 2025');
    });

    it('should return empty string for empty or invalid dates', () => {
      expect(component.getFormattedDateFull('')).toBe('');
      expect(component.getFormattedDateFull(null)).toBe('');
      expect(component.getFormattedDateFull('invalid')).toBe('');
    });

    it('should return the weekday subtext', () => {
      expect(component.getDateSubtext('2025-05-20')).toBe('Tuesday');
      expect(component.getDateSubtext(null)).toBe('');
    });
  });

  describe('Field Changes', () => {
    it('should take the first value of array inputs', () => {
      component.onFieldChange('from_city_id', [2, 1]);
      expect(component.from_city_id).toBe(2);
    });

    it('should normalize Date values to ISO strings', () => {
      component.onFieldChange('departure_date', new Date(2025, 5, 1));
      expect(component.departure_date).toBe('2025-06-01');
    });

    it('should route travelClass changes to the travelClass field', () => {
      component.onFieldChange('travelClass', 'business');
      expect(component.travelClass).toBe('business');
    });

    it('should emit browseSearchTypeChange when search_type changes', () => {
      const emitted: string[] = [];
      component.browseSearchTypeChange.subscribe((value) => emitted.push(value));

      component.onFieldChange('search_type', 'round_trip');

      expect(component.search_type).toBe('round_trip');
      expect(emitted).toEqual(['round_trip']);
    });

    it('should move the return min date with the departure date', () => {
      const today = component.returnMinDate();
      expect(today.getTime()).toBe(component.todayDate().getTime());

      component.onFieldChange('departure_date', '2025-06-01');

      expect(component.returnMinDate().getFullYear()).toBe(2025);
      expect(component.returnMinDate().getMonth()).toBe(5);
      expect(component.returnMinDate().getDate()).toBe(1);
    });
  });

  describe('Search Emission', () => {
    it('should emit the current criteria on search click', () => {
      const emitted: TrainSearchCriteria[] = [];
      component.search.subscribe((criteria) => emitted.push(criteria));
      component.from_city_id = 1;
      component.to_city_id = 2;
      component.departure_date = '2025-06-01';

      component.onSearchClick();

      expect(emitted.length).toBe(1);
      expect(emitted[0]).toEqual(
        jasmine.objectContaining({
          search_type: 'one_way',
          from_city_id: 1,
          to_city_id: 2,
          departure_date: '2025-06-01',
          class: 'economy',
        }),
      );
      expect(emitted[0].return_date).toBeUndefined();
    });

    it('should include return_date only when set', () => {
      const emitted: TrainSearchCriteria[] = [];
      component.search.subscribe((criteria) => emitted.push(criteria));
      component.return_date = '2025-06-10';

      component.onSearchClick();

      expect(emitted[0].return_date).toBe('2025-06-10');
    });

    it('should preserve booking_for and travelers from the facade criteria', () => {
      searchFacade.criteria.set({
        search_type: 'one_way',
        from_city_id: 1,
        to_city_id: 2,
        departure_date: '2025-06-01',
        class: 'economy',
        booking_for: 42,
        travelers: [{ traveler_type: 'user', traveler_id: 7 }],
      });
      const emitted: TrainSearchCriteria[] = [];
      component.search.subscribe((criteria) => emitted.push(criteria));

      component.onSearchClick();

      expect(emitted[0].booking_for).toBe(42);
      expect(emitted[0].travelers).toEqual([
        { traveler_type: 'user', traveler_id: 7 },
      ]);
    });
  });

  describe('Labels', () => {
    it('should resolve city details through the options facade', () => {
      expect(component.getCityDetail(1)).toBe('Riyadh');
      expect(component.getCityDetail(99)).toBe('');
      expect(component.getCityDetail(null)).toBe('');
    });

    it('should resolve trip type and class labels with raw-value fallback', () => {
      component.search_type = 'round_trip';
      expect(component.getTripTypeLabel()).toBe('round trip');

      component.travelClass = 'business';
      expect(component.getClassLabel()).toBe('Business');

      component.travelClass = 'unknown_class';
      expect(component.getClassLabel()).toBe('unknown_class');
    });
  });
});
