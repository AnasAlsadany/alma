import { Routes } from '@angular/router';

export const chatRoutes: Routes = [
  {
    path: 'chat',
    loadComponent: () =>
      import('./live-chat.component').then((m) => m.LiveChatComponent),
    title: 'Live Chat',
  },
];
