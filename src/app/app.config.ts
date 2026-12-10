import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import {
  provideRouter,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';
import { routes } from './app.routes';
// import {
//   provideClientHydration,
//   withEventReplay,
// } from '@angular/platform-browser';
import {
  provideHttpClient,
  withFetch,
  withInterceptors,
} from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideToastr } from 'ngx-toastr';

import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { loadingInterceptor } from 'core/interceptors/loading.interceptor';
import { tokenInterceptor } from 'core/interceptors/token.interceptor';
import { authHttpInterceptor } from 'core/interceptors/auth-http.interceptor';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideAnimations(), // required animations providers
    provideToastr({
      positionClass: 'toast-bottom-right',
      closeButton: true,
      progressBar: false,
      timeOut: 5000,
      preventDuplicates: true,
    }),
    provideRouter(
      routes,
      withPreloading(PreloadAllModules) // Preload all lazy-loaded modules after initial load
    ),
    provideHttpClient(
      withFetch(),
      withInterceptors([
        loadingInterceptor,
        tokenInterceptor,
        authHttpInterceptor,
      ])
    ),

    provideTranslateService({
      loader: provideTranslateHttpLoader({
        prefix: './assets/i18n/',
        suffix: `.json?v=${environment.i18nVersion}`,
      }),
      fallbackLang: 'en',
      lang: 'en',
    }),
  ],
};
