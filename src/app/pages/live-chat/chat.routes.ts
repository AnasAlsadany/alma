import { Routes } from '@angular/router';

export const chatRoutes: Routes = [
  {
    path: 'chat',
    loadComponent: () =>
      import('./live-chat.component').then((m) => m.LiveChatComponent),
    title: 'Live Chat',
    children: [
      {
        path: '',
        redirectTo: 'platform-chat',
        pathMatch: 'full',
      },
      {
        path: 'platform-chat',
        loadComponent: () =>
            import(
              '../../feature/live-chat-feature/platform-chat/platform-chat.component'
          ).then((m) => m.PlatformChatComponent as any),
        title: 'Chat',
      },
      {
        path: 'whatsapp',
        loadComponent: () =>
          import(
            '../../feature/live-chat-feature/whatsapp-chat/whatsapp-chat.component'
          ).then((m) => m.WhatsappChatComponent as any),
        title: 'Whatsapp',
      },
    ],
  },
];
