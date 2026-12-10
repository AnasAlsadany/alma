import { Component, OnInit, inject, signal, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { NotificationService, ToggleNotificationRequest } from '../../../service/notification.service';
import { StaffService } from '../../../../../feature/myAlma/staff/services/staff.service';
import { StaffListResponse } from '../../../../../config/staff.interface';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NoDataComponent } from '../../../../../shared/components/no-data/no-data.component';
import { NotificationNotfoundComponent } from '../../../../../shared/svg/notification-notfound/notification-notfound.component';
import { NotificationSettingsBaseService } from '../shared/notification-settings-base.service';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { ToggleInputComponent } from '../../../../../shared/components/inputs/toggle-input/toggle-input.component';

@Component({
    selector: 'app-super-admin-notification-settings',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        TranslateModule,
        NoDataComponent,
        SelectInputComponent,
        ToggleInputComponent
    ],
    templateUrl: './super-admin-notification-settings.component.html',
    styleUrls: ['./super-admin-notification-settings.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuperAdminNotificationSettingsComponent implements OnInit {
    private notificationService = inject(NotificationService);
    private staffService = inject(StaffService);
    private baseService = inject(NotificationSettingsBaseService);
    private cdr = inject(ChangeDetectorRef);
    private translate = inject(TranslateService);

    notificationNotFound = NotificationNotfoundComponent;

    // Signals for state
    loading = signal<boolean>(false);
    settingsData = signal<any[]>([]);
    usersList = signal<any[]>([]);
    categories = signal<string[]>([]);
    groupedSettings = signal<{ [key: string]: any[] }>({});
    expandedCategories = signal<Set<string>>(new Set());

    // Dropdown control
    selectedUserControl = new FormControl('all');

    constructor() {
        this.selectedUserControl.valueChanges.subscribe(value => {
            this.loadSettingsBasedOnSelection(value);
        });
    }

    ngOnInit(): void {
        this.loadSuperAdminSettings();
        this.categories().forEach(cat => this.expandedCategories().add(cat));
    }

    loadSuperAdminSettings(): void {
        this.loading.set(true);

        this.notificationService.getSuperAdminSettings().subscribe({
            next: (res) => {
                this.processSettingsData(res);
                this.loading.set(false);
                this.cdr.markForCheck();
            },
            error: (err) => {
                this.loading.set(false);
                this.cdr.markForCheck();
            }
        });

        this.staffService.getAllStaff().subscribe({
            next: (res: StaffListResponse) => {
                if (res && res.staff) {
                    const users = res.staff.map((s: any) => {
                        const userId = s.user_id || s.id;
                        const userName = s.user?.name || s.name || (s.first_name + ' ' + s.last_name).trim() || s.email;
                        return {
                            id: userId,
                            name: userName,
                            staff_id: s.id
                        };
                    });
                    this.usersList.set(users);
                    this.cdr.markForCheck();
                }
            },
            error: (err: any) => {
            }
        });
    }

    getSelectOptions(): SelectOption[] {
        const options: SelectOption[] = [{ value: 'all', label: this.translate.instant('ALL_STAFF') }];
        this.usersList().forEach(user => {
            options.push({ value: user.id, label: user.name });
        });
        return options;
    }

    toggleCategory(category: string): void {
        const expanded = new Set(this.expandedCategories());
        if (expanded.has(category)) {
            expanded.delete(category);
        } else {
            expanded.add(category);
        }
        this.expandedCategories.set(expanded);
        this.cdr.markForCheck();
    }

    isCategoryExpanded(category: string): boolean {
        return this.expandedCategories().has(category);
    }

    loadSettingsBasedOnSelection(userId: any): void {
        this.settingsData.set([]);
        this.groupedSettings.set({});
        this.categories.set([]);
        this.loading.set(true);

        if (!userId || userId === 'all') {
            this.loadSuperAdminSettings();
        } else {
            this.notificationService.getEmployeeSettings(Number(userId)).subscribe({
                next: (res) => {
                    this.processSettingsData(res);
                    this.loading.set(false);
                    this.cdr.markForCheck();
                },
                error: (err) => {
                    this.loading.set(false);
                    this.cdr.markForCheck();
                }
            });
        }
    }

    processSettingsData(dataInput: any): void {
        const result = this.baseService.processSettingsData(dataInput);
        this.settingsData.set(result.data);
        this.groupedSettings.set(result.grouped);
        this.categories.set(result.categories);
        result.categories.forEach(cat => {
            if (!this.expandedCategories().has(cat)) {
                const expanded = new Set(this.expandedCategories());
                expanded.add(cat);
                this.expandedCategories.set(expanded);
            }
        });
    }

    getNotificationLabel(type: string): string {
        return this.baseService.getNotificationLabel(type);
    }

    getNotificationDescription(type: string): string {
        return this.baseService.getNotificationDescription(type);
    }

    isSOSNotification(type: string): boolean {
        const lowerType = type.toLowerCase();
        return lowerType.includes('sos') || lowerType === 'sos';
    }

    toggleSetting(isChecked: boolean, item: any): void {
        const notificationType = item.notification_type;

        const selectedUserValue = this.selectedUserControl.value;
        let targetType: ToggleNotificationRequest['target_type'] = 'super_admins';
        let userId: number | undefined = undefined;

        if (selectedUserValue === 'all' || selectedUserValue === null) {
            targetType = 'super_admins';
        } else {
            targetType = 'employee';
            userId = Number(selectedUserValue);
        }

        const payload: ToggleNotificationRequest = {
            target_type: targetType,
            notification_type: notificationType,
            is_enabled: isChecked
        };

        if (userId) {
            payload.user_id = userId;
        }

        this.notificationService.toggleNotification(payload).subscribe({
            next: (res) => {
                setTimeout(() => {
                    const selectedUserValue = this.selectedUserControl.value;
                    this.loadSettingsBasedOnSelection(selectedUserValue);
                }, 300);
            },
            error: (err) => {
                item.is_enabled = !isChecked;
                this.cdr.markForCheck();
            }
        });
    }
}
