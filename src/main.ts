import 'zone.js';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { Chart, registerables } from 'chart.js';
import { register as registerSwiperElement } from 'swiper/element/bundle';

// Register Chart.js components globally
Chart.register(...registerables);
registerSwiperElement();
bootstrapApplication(AppComponent, appConfig).then(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('firebase-messaging-sw.js')
      .then((registration) => console.log('Service Worker registered with scope:', registration.scope))
      .catch((err) => console.error('Service Worker registration failed:', err));
  }
}).catch((err) =>
  console.error(err)
);
