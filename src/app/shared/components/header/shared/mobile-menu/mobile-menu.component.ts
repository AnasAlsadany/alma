import { Component, Input, Output, EventEmitter, signal, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { NavigationBarComponent } from '../navigation-bar/navigation-bar.component';
import { WalletBoxComponent } from '../wallet-box/wallet-box.component';
import { NotificationComponent } from '../notification/notification.component';
import { LangToggleComponent } from '../../../lang-toggle/lang-toggle.component';
import { UserProfileComponent } from '../user-profile/user-profile.component';

@Component({
    selector: 'app-mobile-menu',
    standalone: true,
    imports: [
        CommonModule,
        RouterLink,
        TranslateModule,
        NavigationBarComponent,
        WalletBoxComponent,
        NotificationComponent,
        LangToggleComponent,
        UserProfileComponent
    ],
    templateUrl: './mobile-menu.component.html',
    styleUrls: ['./mobile-menu.component.css']
})
export class MobileMenuComponent implements OnInit, OnDestroy {
    @Input() user: any;
    @Input() dataUser: any;
    @Input() logo: string = '';

    isOpen = signal(false);
    isMobile = signal(false);

    toggleMenu() {
        this.isOpen.update(v => !v);
        if (this.isOpen()) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }

    closeMenu() {
        this.isOpen.set(false);
        document.body.style.overflow = '';
    }

    ngOnInit() {
        this.checkMobile();
    }

    ngOnDestroy() {
        // Cleanup if needed
    }

    @HostListener('window:resize')
    onResize() {
        this.checkMobile();
    }

    private checkMobile(): void {
        if (typeof window !== 'undefined') {
            // Consider mobile if width is less than 768px (typical tablet breakpoint)
            this.isMobile.set(window.innerWidth < 768);
        }
    }

    handleNavigationClick(event: Event) {
        const target = event.target as HTMLElement;

        // 1. Check if we clicked an anchor tag (link)
        // This covers links inside mega-menus and anywhere else
        const anchor = target.closest('a');
        if (anchor) {
            // Check if it's not just a placeholder link with href="#" that meant to toggle something
            // But usually href="#" are prevented or handled.
            // In this app, actual links have routerLink.
            // Assumption: all 'a' tags in nav are intended to navigate (or are harmless to close).
            // Exception: if 'a' tag is a toggle. But toggles seem to be 'li'.
            this.closeMenu();
            return;
        }

        // 2. Check for routerLink items that might not be <a> tags (e.g. <li>)
        // In this project, top-level items are <li> with routerLink

        const listItem = target.closest('.list-item');
        if (listItem) {
            // If the list item has a menu (it's a dropdown toggle), DO NOT close
            if (listItem.classList.contains('has-menu')) {
                return;
            }

            // If it's a list item WITHOUT a menu (direct link), CLOSE it
            this.closeMenu();
        }
    }
}
