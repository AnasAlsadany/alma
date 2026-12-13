import { Pipe, PipeTransform } from '@angular/core';
import { formatGroundServiceValue } from './ground-service-display.util';

@Pipe({
  name: 'groundServiceDash',
  standalone: true,
})
export class GroundServiceDashPipe implements PipeTransform {
  transform(value: unknown): string {
    return formatGroundServiceValue(value);
  }
}
