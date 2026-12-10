import { Component, OnInit, inject, signal, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { NotificationService, ToggleNotificationRequest } from '../../../service/notification.service';
import { ClientService } from '../../../../../feature/myAlma/client/services/client.service';
import { Corporate, CorporateListResponse } from '../../../../../config/corporate.interface';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NoDataComponent } from '../../../../../shared/components/no-data/no-data.component';
import { NotificationNotfoundComponent } from '../../../../../shared/svg/notification-notfound/notification-notfound.component';
import { NotificationSettingsBaseService } from '../shared/notification-settings-base.service';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';
import { ToggleInputComponent } from '../../../../../shared/components/inputs/toggle-input/toggle-input.component';

@Component({
    selector: 'app-corporate-notification-settings',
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
    templateUrl: './corporate-notification-settings.component.html',
    styleUrls: ['./corporate-notification-settings.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CorporateNotificationSettingsComponent implements OnInit {
    private notificationService = inject(NotificationService);
    private clientService = inject(ClientService);
    private baseService = inject(NotificationSettingsBaseService);
    private cdr = inject(ChangeDetectorRef);
    private translate = inject(TranslateService);

    notificationNotFound = NotificationNotfoundComponent;

    // Signals for state
    loading = signal<boolean>(false);
    settingsData = signal<any[]>([]);
    allSettingsData = signal<any[]>([]); // Store all settings for filtering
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
        this.loadCorporateAdmins();
    }

    loadCorporateAdmins(): void {
        this.loading.set(true);

        this.clientService.getAllCorporates(1, 100).subscribe({
            next: (res: CorporateListResponse) => {
                if (res && res.data) {
                    const corporates = res.data.map((c: Corporate) => ({
                        id: c.id,
                        user_id: (c as any).user_id || null,
                        name: c.name || `Corporate ${c.id}`
                    }));
                    this.usersList.set(corporates);
                    this.cdr.markForCheck();
                }
            },
            error: (err: any) => {
                this.loading.set(false);
                this.cdr.markForCheck();
            }
        });

        this.notificationService.getCorporateAdminsSettings().subscribe({
            next: (res) => {
                let allData: any[] = [];

                if (res && res.data && typeof res.data === 'object' && !Array.isArray(res.data)) {
                    const dataKeys = Object.keys(res.data);
                    const numericKeys = dataKeys.filter(key => !isNaN(Number(key)));
                    if (numericKeys.length > 0) {
                        allData = numericKeys.reduce((acc: any[], key: string) => {
                            const userSettings = res.data[key];
                            if (Array.isArray(userSettings)) {
                                return acc.concat(userSettings.map((setting: any) => ({
                                    ...setting,
                                    user_id: Number(key)
                                })));
                            }
                            return acc;
                        }, []);
                    } else {
                        allData = this.baseService.extractSettingsArray(res);
                    }
                } else {
                    allData = this.baseService.extractSettingsArray(res);
                }

                this.allSettingsData.set(allData);
                this.processSettingsData(res);
                this.loading.set(false);
                this.cdr.markForCheck();

                const currentCorporates = this.usersList();
                if (currentCorporates.length > 0) {
                    this.updateCorporateUserIds(currentCorporates);
                }
            },
            error: (err) => {
                this.loading.set(false);
                this.cdr.markForCheck();
            }
        });
    }

    private updateCorporateUserIds(corporates: any[]): void {
        const allSettings = this.allSettingsData();

        if (allSettings.length === 0) {
            return;
        }

        const userToCorporateMap = new Map<number, { id: number, name: string }>();

        allSettings.forEach((setting: any) => {
            if (setting.user_id && !userToCorporateMap.has(setting.user_id)) {
                userToCorporateMap.set(setting.user_id, {
                    id: setting.user_id,
                    name: setting.user_name || setting.user?.name || `Corporate Admin ${setting.user_id}`
                });
            }
        });

        const updatedCorporates = corporates.map((c: any) => {
            let userId = c.user_id;

            if (!userId) {
                for (const [uid, corpInfo] of userToCorporateMap.entries()) {
                    if (corpInfo.name === c.name || corpInfo.id === c.id) {
                        userId = uid;
                        break;
                    }
                }

                if (!userId) {
                    const matchingSetting = allSettings.find((s: any) =>
                        s.corporate_id === c.id || s.user_id === c.id
                    );
                    if (matchingSetting) {
                        userId = matchingSetting.user_id;
                    }
                }
            }

            return {
                ...c,
                user_id: userId || c.id
            };
        });

        this.usersList.set(updatedCorporates);
        this.cdr.markForCheck();
    }

    loadSettingsBasedOnSelection(userId: any): void {
        this.settingsData.set([]);
        this.groupedSettings.set({});
        this.categories.set([]);
        this.loading.set(true);

        if (userId === 'all') {
            this.loadCorporateAdmins();
        } else {
            const corporate = this.usersList().find((c: any) => c.id === Number(userId));
            const corporateAdminId = Number(userId);

            this.notificationService.getCorporateAdminEmployeesSettings(corporateAdminId).subscribe({
                next: (res) => {
                    const extractedData = this.baseService.extractSettingsArray(res);
                    this.processSettingsData(extractedData);
                    this.loading.set(false);
                    this.cdr.markForCheck();
                },
                error: (err) => {
                    const allData = this.allSettingsData();
                    if (allData.length > 0) {
                        this.processSettingsData(allData);
                    } else {
                        this.processSettingsData([]);
                    }
                    this.loading.set(false);
                    this.cdr.markForCheck();
                }
            });
        }
    }

    private filterAndDisplaySettings(allData: any[], targetUserId: number, corporateId: any): void {
        if (allData.length === 0) {
            this.processSettingsData([]);
            this.loading.set(false);
            this.cdr.markForCheck();
            return;
        }

        const sample = allData[0];
        const hasUserId = 'user_id' in sample;

        let filteredData: any[] = [];

        if (hasUserId) {
            filteredData = allData.filter((item: any) => {
                return item.user_id === targetUserId ||
                       (item.user && item.user.id === targetUserId);
            });

            if (filteredData.length === 0) {
                filteredData = allData.filter((item: any) => {
                    return item.corporate_id === Number(corporateId) ||
                           item.corporate_admin_id === Number(corporateId);
                });
            }
        } else {
            filteredData = allData;
        }

        if (filteredData.length > 0) {
            this.processSettingsData(filteredData);
            this.loading.set(false);
            this.cdr.markForCheck();
        } else {
            this.processSettingsData([]);
            this.loading.set(false);
            this.cdr.markForCheck();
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

    getSelectOptions(): SelectOption[] {
        const options: SelectOption[] = [{ value: 'all', label: this.translate.instant('ALL_CORPORATE_ADMINS') }];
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
        let targetType: ToggleNotificationRequest['target_type'] = 'corporate_admins';
        let userId: number | undefined = undefined;

        if (selectedUserValue === 'all' || selectedUserValue === null) {
            targetType = 'corporate_admins';
        } else {
            targetType = 'corporate_admin';
            const corporate = this.usersList().find((c: any) => c.id === Number(selectedUserValue));
            userId = corporate && corporate.user_id ? corporate.user_id : Number(selectedUserValue);
        }

        const payload: ToggleNotificationRequest = {
            target_type: targetType,
            notification_type: notificationType,
            is_enabled: isChecked ,
            user_id: userId
        };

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
