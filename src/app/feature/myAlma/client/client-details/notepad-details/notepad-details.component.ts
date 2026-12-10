import { Component, Input } from '@angular/core';
import { NotepadEntry } from '../../../../../config/client-details.interface';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-notepad-details',
  imports: [CommonModule, TranslateModule ],
  templateUrl: './notepad-details.component.html',
  styleUrls: ['./notepad-details.component.css' , '../client-details.component.css']
})
export class NotepadDetailsComponent {

  @Input() clientDetails!: NotepadEntry[];
}
