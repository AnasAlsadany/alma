import { Pipe, PipeTransform } from '@angular/core';
import { formatFileSize } from '../utils/file.util';

@Pipe({
  name: 'fileSize',
  standalone: true,
})
export class FileSizePipe implements PipeTransform {
  transform(bytes: number | null | undefined): string {
    if (bytes == null) {
      return '';
    }
    return formatFileSize(bytes);
  }
}
