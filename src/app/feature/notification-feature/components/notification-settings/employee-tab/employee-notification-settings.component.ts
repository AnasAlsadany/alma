import { Component, OnInit, inject, signal, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { NotificationService, ToggleNotificationRequest } from '../../../service/notification.service';
import { StaffService } from '../../../../../feature/myAlma/staff/services/staff.service';
import { ClientService } from '../../../../../feature/myAlma/client/services/client.service';
import { StaffListResponse } from '../../../../../config/staff.interface';
import { Corporate, CorporateListResponse } from '../../../../../config/corporate.interface';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NoDataComponent } from '../../../../../shared/components/no-data/no-data.component';
import { NotificationNotfoundComponent } from '../../../../../shared/svg/notification-notfound/notification-notfound.component';
import { NotificationSettingsBaseService } from '../shared/notification-settings-base.service';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { ToggleInputComponent } from '../../../../../shared/components/inputs/toggle-input/toggle-input.component';

@Component({
    selector: 'app-employee-notification-settings',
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
    templateUrl: './employee-notification-settings.component.html',
    styleUrls: ['./employee-notification-settings.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeNotificationSettingsComponent implements OnInit {
    private notificationService = inject(NotificationService);
    private staffService = inject(StaffService);
    private clientService = inject(ClientService);
    private baseService = inject(NotificationSettingsBaseService);
    private cdr = inject(ChangeDetectorRef);
    private translate = inject(TranslateService);

    notificationNotFound = NotificationNotfoundComponent;

    // Signals for state
    loading = signal<boolean>(false);
    settingsData = signal<any[]>([]);
    usersList = signal<any[]>([]); // Corporate list (with user_id mapping)
    employeeListForSelectedCorporate = signal<any[]>([]);
    categories = signal<string[]>([]);
    groupedSettings = signal<{ [key: string]: any[] }>({});
    expandedCategories = signal<Set<string>>(new Set());

    // Dropdown controls
    selectedUserControl = new FormControl('all'); // Corporate dropdown
    selectedEmployeeControl = new FormControl('all'); // Employee dropdown

    constructor() {
        this.selectedUserControl.valueChanges.subscribe(value => {
            this.loadSettingsBasedOnSelection(value);
        });

        this.selectedEmployeeControl.valueChanges.subscribe(value => {
            if (value) {
                this.loadEmployeeSettingsInternal(value);
            }
        });
    }

    ngOnInit(): void {
        this.loadEmployees();
    }

    loadEmployees(): void {
        this.loading.set(true);
        this.notificationService.getEmployeesSettings().subscribe({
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

        this.clientService.getAllCorporates(1, 100).subscribe({
            next: (res: CorporateListResponse) => {
                if (res && res.data) {
                    const corporates = res.data.map((c: Corporate) => ({
                        id: c.id,
                        user_id: (c as any).user_id || c.id,
                        name: c.name || `Corporate ${c.id}`
                    }));
                    this.usersList.set(corporates);
                    this.cdr.markForCheck();
                }
            },
            error: (err: any) => {
            }
        });
    }

    loadSettingsBasedOnSelection(userId: any): void {
        this.selectedEmployeeControl.setValue('all', { emitEvent: false });
        this.employeeListForSelectedCorporate.set([]);
        this.settingsData.set([]);
        this.groupedSettings.set({});
        this.categories.set([]);
        this.loading.set(true);

        if (userId === 'all') {
            this.loadEmployees();
        } else {
            const corporate = this.usersList().find((c: any) => c.id === Number(userId));
            const corporateAdminId = corporate && corporate.user_id ? corporate.user_id : Number(userId);

            // Use the new endpoint: /api/users/corporate-admin/{id}/employees
            this.staffService.getCorporateAdminEmployees(corporateAdminId).subscribe({
                next: (res: any) => {
                    if (res && res.staff && res.staff.length > 0) {
                        const employees = res.staff.map((s: any) => {
                            const empId = s.user_id || s.id || s.user?.id;
                            const empName = s.user?.name || s.name || (s.first_name && s.last_name ? `${s.first_name} ${s.last_name}`.trim() : '') || s.email || `Employee ${empId}`;
                            return {
                                id: empId,
                                name: empName
                            };
                        });
                        this.employeeListForSelectedCorporate.set(employees);
                        this.cdr.markForCheck();
                    } else {
                        this.employeeListForSelectedCorporate.set([]);
                        this.cdr.markForCheck();
                    }
                },
                error: (err) => {
                    this.employeeListForSelectedCorporate.set([]);
                    this.cdr.markForCheck();
                }
            });

            this.notificationService.getCorporateAdminEmployeesSettings(corporateAdminId).subscribe({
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

    loadEmployeeSettingsInternal(employeeId: any): void {
        if (!employeeId || employeeId === 'all') {
            const corpId = this.selectedUserControl.value;
            if (corpId && corpId !== 'all') {
                const corporate = this.usersList().find((c: any) => c.id === Number(corpId));
                const corporateAdminId = corporate && corporate.user_id ? corporate.user_id : Number(corpId);
                this.loading.set(true);

                this.notificationService.getCorporateAdminEmployeesSettings(corporateAdminId).subscribe({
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
            } else {
                this.loadEmployees();
            }
            return;
        }

        this.loading.set(true);
        this.notificationService.getEmployeeSettings(Number(employeeId)).subscribe({
            next: (res) => {
                this.processSettingsData(res);
                this.loading.set(false);
                this.cdr.markForCheck();
            },
            error: (err) => {
                if (err.status === 404) {
                    const corpId = this.selectedUserControl.value;
                    if (corpId && corpId !== 'all') {
                        const corporate = this.usersList().find((c: any) => c.id === Number(corpId));
                        const corporateAdminId = corporate && corporate.user_id ? corporate.user_id : Number(corpId);

                        this.notificationService.getCorporateAdminEmployeesSettings(corporateAdminId).subscribe({
                            next: (res) => {
                                this.processSettingsData(res);
                                this.loading.set(false);
                                this.cdr.markForCheck();
                            },
                            error: (err2) => {
                                this.loading.set(false);
                                this.cdr.markForCheck();
                            }
                        });
                    } else {
                        this.loading.set(false);
                        this.cdr.markForCheck();
                    }
                } else {
                    this.loading.set(false);
                    this.cdr.markForCheck();
                }
            }
        });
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

    getCorporateSelectOptions(): SelectOption[] {
        const options: SelectOption[] = [{ value: 'all', label: this.translate.instant('ALL_CORPORATES') }];
        this.usersList().forEach(user => {
            options.push({ value: user.id, label: user.name });
        });
        return options;
    }

    getEmployeeSelectOptions(): SelectOption[] {
        const options: SelectOption[] = [{ value: 'all', label: this.translate.instant('ALL_EMPLOYEES') }];
        this.employeeListForSelectedCorporate().forEach(emp => {
            options.push({ value: emp.id, label: emp.name });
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

        const selectedEmployee = this.selectedEmployeeControl.value;
        const selectedCorporate = this.selectedUserControl.value;

        let targetType: ToggleNotificationRequest['target_type'] = 'employees';
        let userId: number | undefined = undefined;

        if (selectedEmployee && selectedEmployee !== 'all') {
            targetType = 'employee';
            userId = Number(selectedEmployee);
        } else if (selectedCorporate && selectedCorporate !== 'all') {
            targetType = 'employees';
        } else {
            targetType = 'employees';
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
                    const selectedEmployee = this.selectedEmployeeControl.value;
                    if (selectedEmployee && selectedEmployee !== 'all') {
                        this.loadEmployeeSettingsInternal(selectedEmployee);
                    } else {
                        const selectedUserValue = this.selectedUserControl.value;
                        this.loadSettingsBasedOnSelection(selectedUserValue);
                    }
                }, 300);
            },
            error: (err) => {
                item.is_enabled = !isChecked;
                this.cdr.markForCheck();
            }
        });
    }
}
