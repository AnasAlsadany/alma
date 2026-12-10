import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { BookTripBtnComponent } from './book-trip-btn.component';
import { DelegatedAccessService } from '../../../../../feature/delegated-access/delegated-access.service';
import {
  getRememberedHomeSearchTab,
  rememberHomeSearchTab,
} from '../../../../../feature/booking-trip/utils/home-search-tab-memory.util';

describe('BookTripBtnComponent', () => {
  let component: BookTripBtnComponent;
  let fixture: ComponentFixture<BookTripBtnComponent>;
  let events$: Subject<NavigationEnd>;
  let routerStub: {
    url: string;
    events: Subject<NavigationEnd>;
  };

  beforeEach(async () => {
    sessionStorage.clear();
    events$ = new Subject<NavigationEnd>();
    routerStub = {
      url: '/alma/dashboard',
      events: events$,
    };

    await TestBed.configureTestingModule({
      imports: [BookTripBtnComponent],
      providers: [
        { provide: Router, useValue: routerStub },
        {
          provide: DelegatedAccessService,
          useValue: { pageLocked: () => false },
        },
      ],
    })
      .overrideComponent(BookTripBtnComponent, {
        set: { template: '', imports: [] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(BookTripBtnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('targets flight when outside Book a Trip', () => {
    expect(component.bookingRoute()).toBe('/alma/booking-trip/flight');
  });

  it('keeps the current tab while inside Book a Trip', () => {
    routerStub.url = '/alma/booking-trip/esim';
    events$.next(
      new NavigationEnd(1, '/alma/booking-trip/esim', '/alma/booking-trip/esim'),
    );
    fixture.detectChanges();

    expect(component.bookingRoute()).toBe('/alma/booking-trip/esim');
    expect(getRememberedHomeSearchTab()).toBe('esim');
  });

  it('clears remembered tab when exiting Book a Trip', () => {
    rememberHomeSearchTab('esim');
    (component as unknown as { lastUrl: string }).lastUrl =
      '/alma/booking-trip/esim';

    events$.next(new NavigationEnd(2, '/alma/dashboard', '/alma/dashboard'));
    fixture.detectChanges();

    expect(getRememberedHomeSearchTab()).toBe('flight');
    expect(component.bookingRoute()).toBe('/alma/booking-trip/flight');
  });

  it('does not clear memory on internal Book a Trip navigation', () => {
    rememberHomeSearchTab('esim');
    (component as unknown as { lastUrl: string }).lastUrl =
      '/alma/booking-trip/esim';

    events$.next(
      new NavigationEnd(
        3,
        '/alma/booking-trip/esim/list',
        '/alma/booking-trip/esim/list',
      ),
    );
    fixture.detectChanges();

    expect(getRememberedHomeSearchTab()).toBe('esim');
    expect(component.bookingRoute()).toBe('/alma/booking-trip/esim');
  });
});
