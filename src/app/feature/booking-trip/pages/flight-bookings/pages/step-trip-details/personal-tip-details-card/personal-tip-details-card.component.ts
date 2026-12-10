import { Component, input, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
@Component({
    selector: 'app-personal-tip-details-card',
    standalone: true,
    imports: [TranslateModule],
    templateUrl: './personal-tip-details-card.component.html',
    styleUrl: './personal-tip-details-card.component.css'
})
export class PersonalTipDetailsCardComponent {
    @Input()
    flightData: any;
    getFormattedDate(date: Date | string | undefined): string {
        if (!date)
            return 'Sunday, 22 June 2025';
        const d = typeof date === 'string' ? new Date(date) : date;
        if (isNaN(d.getTime()))
            return 'Sunday, 22 June 2025';
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    }
    titleInBody = input<boolean>(false);
    flagTitle = input<boolean>(false);
    ngOnInit(): void {
        // console.log(this.flightData);
    }
}

