import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WalletBoxComponent } from './wallet-box.component';

describe('WalletBoxComponent', () => {
  let component: WalletBoxComponent;
  let fixture: ComponentFixture<WalletBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WalletBoxComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WalletBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
