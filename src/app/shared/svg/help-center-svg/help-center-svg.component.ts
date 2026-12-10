import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-help-center-svg',
  imports: [],
  templateUrl: './help-center-svg.component.html',
  styleUrl: './help-center-svg.component.css'
})
export class HelpCenterSvgComponent {

  @Input() svgname: string = '';
}
