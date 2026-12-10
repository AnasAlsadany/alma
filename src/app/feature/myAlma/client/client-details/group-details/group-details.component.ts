import { Component, Input } from '@angular/core';
import { GroupDetail } from '../../../../../config/client-details.interface';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-group-details',
  imports: [
    CommonModule,
    TranslateModule,
  ],
  templateUrl: './group-details.component.html',
  styleUrls: ['./group-details.component.css' , '../client-details.component.css']
})
export class GroupDetailsComponent {
  @Input() clientDetails!: GroupDetail[];
}
