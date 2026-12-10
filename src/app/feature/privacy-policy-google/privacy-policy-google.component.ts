import { Component } from '@angular/core';

@Component({
  selector: 'app-privacy-policy-google',
  standalone: true,
  imports: [],
  templateUrl: './privacy-policy-google.component.html',
  styleUrl: './privacy-policy-google.component.css',
})
export class PrivacyPolicyGoogleComponent {
  onTocLinkClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
    if (!anchor) {
      return;
    }

    const hash = anchor.getAttribute('href');
    if (!hash || hash.length < 2) {
      return;
    }

    const id = decodeURIComponent(hash.slice(1));
    const el = document.getElementById(id);
    if (!el) {
      return;
    }

    event.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', hash);
  }
}
