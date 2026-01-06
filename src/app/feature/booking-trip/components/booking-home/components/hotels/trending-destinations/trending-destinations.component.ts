import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
interface StayCategory {
  id: number;
  title: string;
  image: string;
}
@Component({
  selector: 'app-trending-destinations',
  standalone: true,
  imports: [TranslateModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './trending-destinations.component.html',
  styleUrl: './trending-destinations.component.css',
})
export class TrendingDestinationsComponent {
   categories: StayCategory[] = [
    {
      id: 1,
      title: 'Apart hotel',
      image: '/assets/FakeImage/img5.png',
    },
    {
      id: 2,
      title: 'Resort',
      image: '/assets/FakeImage/img6.png',
    },
    {
      id: 3,
      title: 'Spa',
      image: '/assets/FakeImage/image4.png',
    },
    {
      id: 4,
      title: 'All inclusive',
      image: '/assets/FakeImage/img6.png',
    },
    {
      id: 10,
      title: 'Spa',
      image: '/assets/FakeImage/image4.png',
    },
       {
      id: 222,
      title: 'Resort',
      image: '/assets/FakeImage/img6.png',
    },
  ];

  onSelect(category: StayCategory): void {
    console.log('Selected category:', category);
  }


}
