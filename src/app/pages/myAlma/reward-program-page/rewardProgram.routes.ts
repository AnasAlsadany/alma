import { Routes } from '@angular/router';

export const RewardProgramRoutes: Routes = [
  {
    path: 'reward-program',
    loadComponent: () => import('./reward-program-page.component').then(m => m.RewardProgramPageComponent),
    title: 'reward-program',
    children: [
      { path: '', redirectTo: 'reward-program', pathMatch: 'full' },
      { path: 'reward-program', loadComponent: () => import('../../../feature/myAlma/reward-program-feature/reward-program-feature.component').then(m => m.RewardProgramFeatureComponent), title: 'reward-program'  , children: [
        { path: '', redirectTo: 'reward-list', pathMatch: 'full' },
        { path: 'reward-list', loadComponent: () => import('../../../feature/myAlma/reward-program-feature/reward-program-list-feature/reward-program-list-feature.component').then(m => m.RewardProgramListFeatureComponent), title: 'reward program list'  , children: [
          { path: '', redirectTo: 'reward-logs', pathMatch: 'full' },
          { path: 'reward-logs', loadComponent: () => import('../../../feature/myAlma/reward-program-feature/reward-program-list-feature/reward-logs/reward-logs.component').then(m => m.RewardLogsComponent), title: 'reward logs' },
          { path: 'reward-rules', loadComponent: () => import('../../../feature/myAlma/reward-program-feature/reward-program-list-feature/reward-rules/reward-rules.component').then(m => m.RewardRulesComponent), title: 'reward rules' },
        ]},
      ]},
      { path: 'view-reward-logs/:id', loadComponent: () => import('../../../feature/myAlma/reward-program-feature/reward-program-list-feature/reward-logs/view-reward-logs/view-reward-logs.component').then(m => m.ViewRewardLogsComponent), title: 'view reward logs' },
      { path: 'create-rules', loadComponent: () => import('../../../feature/myAlma/reward-program-feature/reward-program-list-feature/reward-rules/create-reward-rules/create-reward-rules.component').then(m => m.CreateRewardRulesComponent), title: 'create rules' },
      { path: 'edit-rules/:id', loadComponent: () => import('../../../feature/myAlma/reward-program-feature/reward-program-list-feature/reward-rules/edit-reward-rules/edit-reward-rules.component').then(m => m.EditRewardRulesComponent), title: 'edit rules' },
    ],
  },
];
