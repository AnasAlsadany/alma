import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NotificationSettingsBaseService {
  
  extractSettingsArray(dataInput: any): any[] {
    let data: any[] = [];

    if (Array.isArray(dataInput)) {
      data = dataInput;
    } else if (dataInput && Array.isArray(dataInput.data)) {
      data = dataInput.data;
    } else if (dataInput && dataInput.data && typeof dataInput.data === 'object') {
      if (Array.isArray(dataInput.data.flat_list)) {
        data = dataInput.data.flat_list;
      } else if (Array.isArray(dataInput.data.data)) {
        data = dataInput.data.data;
      } else {
        const dataKeys = Object.keys(dataInput.data);
        const numericKeys = dataKeys.filter(key => !isNaN(Number(key)));
        if (numericKeys.length > 0) {
          data = numericKeys.reduce((acc: any[], key: string) => {
            const userSettings = dataInput.data[key];
            if (Array.isArray(userSettings)) {
              return acc.concat(userSettings.map((setting: any) => ({
                ...setting,
                user_id: Number(key)
              })));
            }
            return acc;
          }, []);
        }
      }
    }

    return data;
  }

  processSettingsData(dataInput: any): {
    data: any[];
    grouped: { [key: string]: any[] };
    categories: string[];
  } {
    const data = this.extractSettingsArray(dataInput);

    if (!Array.isArray(data) || data.length === 0) {
      return {
        data: [],
        grouped: {},
        categories: []
      };
    }

    const grouped: { [key: string]: any[] } = {};

    data.forEach(item => {
      const type = item.notification_type || 'System';

      let category = 'System Notifications';
      const lowerType = type.toLowerCase();

      if (lowerType.startsWith('profile')) category = 'Profile Notifications';
      else if (lowerType.includes('booking') || lowerType.includes('travel') || lowerType.includes('flight')) category = 'Travel Notifications';
      else if (lowerType.includes('wallet') || lowerType.includes('fund')) category = 'Wallet Notifications';
      else if (lowerType.includes('support')) category = 'Support Notifications';

      if (item.category) {
        category = item.category.charAt(0).toUpperCase() + item.category.toLowerCase().slice(1) + ' Notifications';
      }

      if (!grouped[category]) grouped[category] = [];
      grouped[category].push(item);
    });

    const categories = Object.keys(grouped);

    return {
      data,
      grouped,
      categories
    };
  }

  getNotificationLabel(type: string): string {
    const map: { [key: string]: string } = {
      'profile.create': 'Create New Profile',
      'profile.update': 'Update Profile',
      'profile.preferences': 'Update Preferences',
      'booking_created': 'Booking Created',
      'wallet_fund_added': 'Fund Added',
    };
    return map[type] || type.replace(/[._]/g, ' ');
  }

  getNotificationDescription(type: string): string {
    const map: { [key: string]: string } = {
      'profile.create': 'Notify when a new profile is created',
      'profile.update': 'Notify when any profile is updated',
    };
    return map[type] || `Receive notifications for ${type.replace(/[._]/g, ' ')}`;
  }
}
