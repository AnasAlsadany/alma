import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationNotfoundComponent } from './notification-notfound.component';

describe('NotificationNotfoundComponent', () => {
  let component: NotificationNotfoundComponent;
  let fixture: ComponentFixture<NotificationNotfoundComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationNotfoundComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotificationNotfoundComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
