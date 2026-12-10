import 'zone.js';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { Chart, registerables } from 'chart.js';
import { register as registerSwiperElement } from 'swiper/element/bundle';

// Register Chart.js components globally
Chart.register(...registerables);
registerSwiperElement();
bootstrapApplication(AppComponent, appConfig).catch((err) =>
  console.error(err)
);
