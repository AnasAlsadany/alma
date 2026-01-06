import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookTripBtnComponent } from './book-trip-btn.component';

describe('BookTripBtnComponent', () => {
  let component: BookTripBtnComponent;
  let fixture: ComponentFixture<BookTripBtnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookTripBtnComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookTripBtnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
