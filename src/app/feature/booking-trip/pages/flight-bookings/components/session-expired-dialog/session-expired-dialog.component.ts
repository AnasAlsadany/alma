import { Component, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
@Component({
    selector: 'app-session-expired-dialog',
    standalone: true,
    imports: [CommonModule, TranslateModule, CustomBtnComponent],
    templateUrl: './session-expired-dialog.component.html',
    styleUrls: ['./session-expired-dialog.component.css']
})
export class SessionExpiredDialogComponent {
    newSearch = output<void>();
    refresh = output<void>();
    onNewSearch(): void {
        this.newSearch.emit();
    }
    onRefresh(): void {
        this.refresh.emit();
    }
}
