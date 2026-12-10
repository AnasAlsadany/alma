import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { Location } from '@angular/common';
import { CommonModule } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';
import { TranslateModule } from '@ngx-translate/core';
import { SuperAdminNotificationSettingsComponent } from './super-admin-tab/super-admin-notification-settings.component';
import { CorporateNotificationSettingsComponent } from './corporate-tab/corporate-notification-settings.component';
import { EmployeeNotificationSettingsComponent } from './employee-tab/employee-notification-settings.component';

@Component({
    selector: 'app-notification-settings',
    standalone: true,
    imports: [
        CommonModule,
        MatTabsModule,
        TranslateModule,
        SuperAdminNotificationSettingsComponent,
        CorporateNotificationSettingsComponent,
        EmployeeNotificationSettingsComponent
    ],
    templateUrl: './notification-settings.component.html',
    styleUrls: ['./notification-settings.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationSettingsComponent implements OnInit {
    private location = inject(Location);

    goBack(): void {
        this.location.back();
    }

    // Tab selection
    selectedTabIndex = 0; // 0: Super Admin, 1: Corporate, 2: Employees

    ngOnInit(): void {
        // Component initialization - tabs will handle their own loading
    }

    onTabChange(index: number): void {
        this.selectedTabIndex = index;
    }
}
