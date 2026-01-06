import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Static routes that can be prerendered
  {
    path: 'alma',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'alma/role',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'alma/role/add',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'alma/staff',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'alma/client',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'corporate',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'corporate/role',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'corporate/role/add',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'corporate/employee',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'corporate/add-employee',
    renderMode: RenderMode.Prerender
  },
  // Parameterized routes should use client-side rendering
  {
    path: 'alma/client/edit-client/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'alma/staff/edit/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'alma/staff/details/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'alma/role/edit/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'corporate/employee/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'corporate/edit-employee/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'corporate/role/edit/:id',
    renderMode: RenderMode.Client
  },
  // Default fallback
  {
    path: '**',
    renderMode: RenderMode.Client
  }
];

// {
//   path: '**',
//   renderMode: RenderMode.Client
// }


