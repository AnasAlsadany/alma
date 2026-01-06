import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

export interface Stay {
  id: number;
  name: string;
  location: string;
  image: string;
  rating: number;
  score: string;
  price: number;
}
@Component({
  selector: 'app-home-listing',
  standalone: true,
  imports: [TranslateModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './home-listing.component.html',
  styleUrl: './home-listing.component.css',
})
export class HomeListingComponent {

   stays: Stay[] = [
    {
      id: 1,
      name: 'The Address Downtown',
      location: 'Downtown Dubai - Burj Khalifa',
      image: '/assets/FakeImage/Image.png',
      rating: 5.0,
      score: '9.2/10',
      price: 350
    },
    {
      id: 2,
      name: 'JW Marriott Marquis Dubai',
      location: 'Business Bay',
      image: '/assets/FakeImage/Image2.png',
      rating: 4.7,
      score: '9.0/10',
      price: 250
    },
     {
      id: 5,
      name: 'The Address Downtown',
      location: 'Downtown Dubai - Burj Khalifa',
      image: '/assets/FakeImage/Image.png',
      rating: 5.0,
      score: '9.2/10',
      price: 350
    },
    {
      id: 3,
      name: 'Armani Hotel Dubai',
      location: 'Burj Khalifa',
      image: '/assets/FakeImage/Mask 1group.png',
      rating: 4.8,
      score: '9.5/10',
      price: 400
    },
    {
      id: 4,
      name: 'The Address Downtown',
      location: 'Downtown Dubai - Burj Khalifa',
      image: '/assets/FakeImage/Image.png',
      rating: 5.0,
      score: '9.2/10',
      price: 350
    }

  ];

  selectStay(stay: Stay): void {
    console.log('Selected stay:', stay);
  }






}
