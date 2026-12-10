import { ChangeDetectionStrategy, Component, DestroyRef, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import {
  AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators,
} from '@angular/forms';
import { filter, map } from 'rxjs';

export interface RoomConfig {
  adults: number;
  children: number;
  infants: number;
  price: number;
}

interface RoomConfigFormControls {
  adults: FormControl<number>;
  children: FormControl<number>;
  infants: FormControl<number>;
  price: FormControl<number>;
}

type RoomConfigFormGroup = FormGroup<RoomConfigFormControls>;

interface GuestRoomConfigForm {
  rooms: FormArray<RoomConfigFormGroup>;
}

@Component({
  selector: 'app-guest-room-config',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './guest-room-config.component.html',
  styleUrl: './guest-room-config.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuestRoomConfigComponent implements OnInit {
  @Input() initialRooms: RoomConfig[] = [];
  @Output() configChanged = new EventEmitter<RoomConfig[]>();
  @Output() apply = new EventEmitter<RoomConfig[]>();

  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly form: FormGroup<GuestRoomConfigForm> = this.fb.group({
    rooms: this.fb.array<RoomConfigFormGroup>([]),
  });

  get roomsArray(): FormArray<RoomConfigFormGroup> {
    return this.form.controls.rooms;
  }

  ngOnInit(): void {
    if (this.initialRooms.length > 0) {
      this.initialRooms.forEach((room) => this.addRoom(room));
    } else {
      this.addRoom();
    }

    this.form.valueChanges
      .pipe(
        filter(() => this.form.valid),
        map(() => this.getRoomConfigs()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((rooms) => this.configChanged.emit(rooms));
  }

  addRoom(room?: RoomConfig): void {
    this.roomsArray.push(this.createRoomGroup(room));
  }

  removeRoom(index: number): void {
    if (this.roomsArray.length > 1) {
      this.roomsArray.removeAt(index);
    }
  }

  updateCount(
    index: number,
    type: keyof Pick<RoomConfig, 'adults' | 'children' | 'infants'>,
    change: number,
  ): void {
    const roomGroup = this.roomsArray.at(index);
    const control = roomGroup.controls[type];
    const newValue = control.value + change;

    if (type === 'adults' && newValue < 1) {
      return;
    }
    if ((type === 'children' || type === 'infants') && newValue < 0) {
      return;
    }

    control.setValue(newValue);
    roomGroup.updateValueAndValidity();
  }

  onApply(): void {
    if (this.form.valid) {
      this.apply.emit(this.getRoomConfigs());
    } else {
      this.form.markAllAsTouched();
    }
  }

  getRoomError(index: number): string | null {
    const roomGroup = this.roomsArray.at(index);
    if (roomGroup.hasError('infantsExceedAdults')) {
      return 'Number of infants cannot be more than adults';
    }
    return null;
  }

  private createRoomGroup(room?: RoomConfig): RoomConfigFormGroup {
    return this.fb.group(
      {
        adults: this.fb.nonNullable.control(room?.adults ?? 1, [
          Validators.required,
          Validators.min(1),
        ]),
        children: this.fb.nonNullable.control(room?.children ?? 0, [
          Validators.required,
          Validators.min(0),
        ]),
        infants: this.fb.nonNullable.control(room?.infants ?? 0, [
          Validators.required,
          Validators.min(0),
        ]),
        price: this.fb.nonNullable.control(room?.price ?? 1630),
      },
      { validators: infantsValidator },
    );
  }

  private getRoomConfigs(): RoomConfig[] {
    return this.form.getRawValue().rooms;
  }
}

function infantsValidator(control: AbstractControl): ValidationErrors | null {
  const adults = control.get('adults')?.value ?? 0;
  const infants = control.get('infants')?.value ?? 0;

  if (infants > adults) {
    return { infantsExceedAdults: true };
  }
  return null;
}
