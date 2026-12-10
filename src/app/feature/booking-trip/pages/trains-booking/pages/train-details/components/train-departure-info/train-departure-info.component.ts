import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TrainDepartureCardVm } from '../../../../utils/mappers/train-departure.mapper';

@Component({
  selector: 'app-train-departure-info',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './train-departure-info.component.html',
  styleUrls: ['./train-departure-info.component.css']
})
export class TrainDepartureInfoComponent {
  @Input() departure: TrainDepartureCardVm | null = null;
  /** @deprecated Use `departure` */
  @Input() set data(value: TrainDepartureCardVm | null) {
    this.departure = value;
  }
  @Input() dropdown = false;
  isCollapsed = false;

  toggleCollapse() {
    this.isCollapsed = !this.isCollapsed;
  }
}
