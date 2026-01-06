import { Component, input, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-hotel-header',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './hotel-header.component.html',
  styleUrls: ['./hotel-header.component.css']
})
export class HotelHeaderComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private location = inject(Location);

  hotel = input.required<any>();

  goBack(): void {
    this.location.back();
  }

  navigateToImages(): void {
    const hotelId = this.route.snapshot.params['id'];
    if (hotelId) {
      // Get the current URL and replace 'details/:id' with 'images/:id'
      const currentUrl = this.router.url;
      const newUrl = currentUrl.replace(/\/details\/\d+/, `/images/${hotelId}`);
      this.router.navigateByUrl(newUrl);
    }
  }
}

