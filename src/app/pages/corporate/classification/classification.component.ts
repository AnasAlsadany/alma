import { Component } from '@angular/core';
import { PageHeadComponent } from "../../../shared/components/page-head/page-head.component";
import { CustomBtnComponent } from "../../../shared/components/button/custom-btn/custom-btn.component";
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ClassificationService, ModalType } from '../../../feature/classification/classification.service';

@Component({
  selector: 'app-classification',
  imports: [PageHeadComponent, CustomBtnComponent, RouterOutlet , RouterLink, RouterLinkActive , TranslateModule],
  templateUrl: './classification.component.html',
  styleUrl: './classification.component.css'
})
export class ClassificationComponent {

  constructor(
    private classificationService: ClassificationService,
    private router: Router
  ) {}

  addClassification() {

    const currentUrl = this.router.url;

    let modalType: ModalType = 'grade';

    if (currentUrl.includes('/distination') || currentUrl.includes('/destination')) {
      modalType = 'destination';
    }

    this.classificationService.openAddModal(modalType);
  }
}
