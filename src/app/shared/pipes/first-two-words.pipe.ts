import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'firstTwoWords',
  standalone: true
})
export class FirstTwoWordsPipe implements PipeTransform {
  transform(value: string | undefined | null): string {
    if (!value) return '';
    const words = value.trim().split(/\s+/);
    return words.slice(0, 2).join(' ');
  }
}
