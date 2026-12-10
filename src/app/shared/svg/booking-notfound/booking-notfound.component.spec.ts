import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingNotfoundComponent } from './booking-notfound.component';

describe('BookingNotfoundComponent', () => {
  let component: BookingNotfoundComponent;
  let fixture: ComponentFixture<BookingNotfoundComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingNotfoundComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookingNotfoundComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
