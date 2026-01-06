import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FaqUserComponent } from './faq-user.component';

describe('FaqUserComponent', () => {
  let component: FaqUserComponent;
  let fixture: ComponentFixture<FaqUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FaqUserComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FaqUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
