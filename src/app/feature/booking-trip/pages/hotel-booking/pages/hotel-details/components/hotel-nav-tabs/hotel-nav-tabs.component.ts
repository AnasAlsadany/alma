/**
 * @fileoverview Hotel Navigation Tabs Component
 * Provides sticky navigation between hotel detail sections with scroll-spy functionality.
 * 
 * @author Alma Angular Team
 * @version 2.0.0
 */
import { 
  Component, 
  inject, 
  signal, 
  OnInit, 
  OnDestroy, 
  PLATFORM_ID,
  DestroyRef,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { NavTab } from '../../models/hotel-details-view.models';
import { 
  HOTEL_NAV_TABS, 
  UI_CONFIG,
  SECTION_IDS,
  HOTEL_DETAILS_TRANSLATION_KEYS,
  ARIA_LABELS,
} from '../../constants/hotel-details.constants';

/**
 * Hotel Navigation Tabs Component
 * 
 * Features:
 * - Sticky navigation bar
 * - Smooth scroll to sections
 * - Active tab highlighting based on scroll position
 * - Responsive design
 */
@Component({
  selector: 'app-hotel-nav-tabs',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <nav 
      class="nav-tabs-wrapper d-flex justify-content-between align-items-center mt-4"
      role="navigation"
      [attr.aria-label]="ariaLabels.MAIN_NAV">
      
      <!-- Tab Links -->
      <div class="tabs d-flex gap-4" role="tablist">
        @for (tab of tabs; track tab.id) {
          <a 
            [class.active]="activeTab() === tab.id"
            class="tab-link"
            role="tab"
            [attr.aria-selected]="activeTab() === tab.id"
            [attr.aria-controls]="tab.id"
            [id]="'tab-' + tab.id"
            [tabindex]="activeTab() === tab.id ? 0 : -1"
            (click)="scrollToSection(tab.id, $event)"
            (keydown.enter)="scrollToSection(tab.id, $event)"
            (keydown.space)="scrollToSection(tab.id, $event)">
            {{ tab.labelKey | translate }}
          </a>
        }
      </div>
      
      <!-- Select Room Action Button -->
      <div class="action">
        <button 
          class="btn-select-room" 
          type="button"
          (click)="scrollToSection(sectionIds.ROOMS, $event)"
          [attr.aria-label]="translationKeys.SELECT_ROOM | translate">
          {{ translationKeys.SELECT_ROOM | translate }}
        </button>
      </div>
    </nav>
  `,
  styles: [`
    .nav-tabs-wrapper {
      position: sticky;
      top: 0;
      background: var(--main-bg);
      z-index: 100;
      padding: 10px 0;
      border-bottom: 1px solid var(--border-color, #e5e7eb);
    }
    
    .tab-link {
      font-size: 14px;
      color: var(--main-text);
      text-decoration: none;
      padding-bottom: 12px;
      font-weight: 400;
      border-bottom: 2px solid transparent;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    
    .tab-link:hover, 
    .tab-link.active {
      color: var(--user-theme-color);
      border-bottom-color: var(--user-theme-color);
    }
    
    .tab-link:focus-visible {
      outline: 2px solid var(--user-theme-color);
      outline-offset: 2px;
    }
    
    .btn-select-room {
      background: var(--user-theme-color);
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      cursor: pointer;
      transition: opacity 0.2s ease;
    }
    
    .btn-select-room:hover {
      opacity: 0.9;
    }
    
    .btn-select-room:focus-visible {
      outline: 2px solid white;
      outline-offset: 2px;
    }
    
    /* Responsive styles */
    @media (max-width: 768px) {
      .tabs {
        gap: 12px !important;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        -ms-overflow-style: none;
      }
      
      .tabs::-webkit-scrollbar {
        display: none;
      }
      
      .tab-link {
        font-size: 12px;
        white-space: nowrap;
      }
      
      .btn-select-room {
        padding: 6px 12px;
        font-size: 11px;
      }
    }
  `]
})
export class HotelNavTabsComponent implements OnInit, OnDestroy {
  // ==========================================================================
  // DEPENDENCY INJECTION
  // ==========================================================================
  
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  // ==========================================================================
  // CONSTANTS FOR TEMPLATE
  // ==========================================================================
  
  /** Navigation tabs configuration */
  readonly tabs: ReadonlyArray<NavTab> = HOTEL_NAV_TABS;
  
  /** Section IDs for navigation */
  readonly sectionIds = SECTION_IDS;
  
  /** Translation keys */
  readonly translationKeys = HOTEL_DETAILS_TRANSLATION_KEYS;
  
  /** ARIA labels */
  readonly ariaLabels = ARIA_LABELS;

  // ==========================================================================
  // STATE
  // ==========================================================================
  
  /** Currently active tab ID */
  readonly activeTab = signal<string>(SECTION_IDS.OVERVIEW);

  // ==========================================================================
  // PRIVATE PROPERTIES
  // ==========================================================================
  
  private scrollListener: (() => void) | null = null;
  private scrollThrottleTimer: ReturnType<typeof setTimeout> | null = null;

  // ==========================================================================
  // LIFECYCLE HOOKS
  // ==========================================================================

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.setupScrollListener();
    }
  }

  ngOnDestroy(): void {
    this.removeScrollListener();
    if (this.scrollThrottleTimer) {
      clearTimeout(this.scrollThrottleTimer);
    }
  }

  // ==========================================================================
  // PUBLIC METHODS
  // ==========================================================================

  /**
   * Scroll to a specific section
   * @param sectionId ID of the section to scroll to
   * @param event Optional event to prevent default behavior
   */
  scrollToSection(sectionId: string, event?: Event): void {
    event?.preventDefault();
    
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const element = document.getElementById(sectionId);
    if (!element) {
      return;
    }

    const headerOffset = UI_CONFIG.SCROLL_OFFSET;
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });

    this.activeTab.set(sectionId);
    
    // Update URL fragment without causing navigation
    // history.replaceState(null, '', `#${sectionId}`);
  }

  /**
   * Navigate to booking page
   */
  navigateToBooking(): void {
    const hotelId = this.route.snapshot.params['id'];
    if (!hotelId) {
      return;
    }

    const currentUrl = this.router.url;
    const newUrl = currentUrl.replace(/\/details\/\d+/, `/details-booking/${hotelId}`);
    this.router.navigateByUrl(newUrl);
  }

  /**
   * Track function for ngFor optimization
   */
  trackByTabId(_index: number, tab: NavTab): string {
    return tab.id;
  }

  // ==========================================================================
  // PRIVATE METHODS
  // ==========================================================================

  /**
   * Setup scroll event listener for active tab detection
   */
  private setupScrollListener(): void {
    this.scrollListener = this.throttle(() => this.handleScroll(), 100);
    window.addEventListener('scroll', this.scrollListener, { passive: true });
  }

  /**
   * Remove scroll event listener
   */
  private removeScrollListener(): void {
    if (this.scrollListener && isPlatformBrowser(this.platformId)) {
      window.removeEventListener('scroll', this.scrollListener);
      this.scrollListener = null;
    }
  }

  /**
   * Handle scroll event to update active tab
   */
  private handleScroll(): void {
    const sections = this.tabs
      .map(tab => ({
        id: tab.id,
        element: document.getElementById(tab.id)
      }))
      .filter((section): section is { id: string; element: HTMLElement } => 
        section.element !== null
      );

    const scrollPosition = window.scrollY + UI_CONFIG.SCROLL_DETECTION_OFFSET;

    // Find the current section based on scroll position
    for (let i = sections.length - 1; i >= 0; i--) {
      const section = sections[i];
      if (section.element.offsetTop <= scrollPosition) {
        if (this.activeTab() !== section.id) {
          this.activeTab.set(section.id);
        }
        break;
      }
    }
  }

  /**
   * Throttle function to limit execution frequency
   */
  private throttle(func: () => void, limit: number): () => void {
    let inThrottle = false;
    return () => {
      if (!inThrottle) {
        func();
        inThrottle = true;
        this.scrollThrottleTimer = setTimeout(() => {
          inThrottle = false;
        }, limit);
      }
    };
  }
}
