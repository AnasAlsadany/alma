import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LoadingComponent } from './shared/components/loading/loading.component';
import { MessagingService } from './core/services/messaging.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, LoadingComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Alma-project';

  constructor(private messagingService: MessagingService) { }

  ngOnInit(): void {
    var lang = localStorage.getItem("app_lang") || "en";
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    // console.log(document.documentElement.dir);
    let userColor = localStorage.getItem("app_theme_color") || "#FF0000";
    let theme = localStorage.getItem("app_theme") || "light";
    document.body.classList.remove("light", "dark");
    document.body.classList.add(theme);
    document.documentElement.style.setProperty(
      "--user-theme-color",
      userColor
    );

    this.messagingService.requestPermission();
    this.messagingService.currentMessage.subscribe((message: any) => {
      if (message) {
        console.log('Notification received:', message);
      }
    });
  }


}
