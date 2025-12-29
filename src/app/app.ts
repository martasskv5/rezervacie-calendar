import { Component, signal, inject, input, OnInit, computed } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeSk from '@angular/common/locales/sk';
import { DataService } from './data.service';
import { Range } from './Models/Calendar';
import { CalendarDayCellComponent } from './calendar-day-cell/calendar-day-cell.component';
import { CalendarRangeService } from './calendar-range.service';

import { NbCalendarModule, NbLayoutModule, NbCalendarSizeValues, NbCardModule } from '@nebular/theme';

// Register Slovak locale
registerLocaleData(localeSk);

@Component({
    selector: 'rezervacie-calendar-root, [data-calendar-root]',
    imports: [NbLayoutModule, NbCalendarModule, NbCardModule],
    templateUrl: './app.html',
    styleUrl: './app.scss'
})
export class App implements OnInit {
    protected readonly title = signal('rezervacie-calendar');
    protected readonly dataService = inject(DataService);
    private readonly rangeService = inject(CalendarRangeService);
    protected customDayCellComponent = CalendarDayCellComponent;
    protected ranges = signal<Range[]>([]);
    protected totalSpaces = signal<number>(0);
    today = new Date();
    showNavigation = false;

    // Dynamic 
    /** User name used for accessing reservations in database */
    protected readonly userName = input<string>('demo');

    /** Size of the calendar */
    protected readonly size = input<NbCalendarSizeValues>('large');

    /** Number of calendars to display (string input) */
    protected readonly numberOfCalendarsInput = input<string>('3');
    protected readonly numberOfCalendars = computed(
        () => Math.max(1, Number(this.numberOfCalendarsInput()) || 1)
    );
    protected readonly calendarIndices = computed(() =>
        Array.from({ length: this.numberOfCalendars() }, (_, i) => i)
    );

    /** Whether to show the bounding month dates (string input) */
    protected readonly boundingMonthInput = input<string>('false');
    protected readonly boundingMonth = computed(
        () => this.boundingMonthInput() === 'true'
    );
    protected readonly boundingMonthComputed = computed(() => this.boundingMonth());

    /** Whether to show the legend (string input) */
    protected readonly showLegendInput = input<string>('true');
    protected readonly showLegend = computed(
        () => this.showLegendInput() === 'true'
    )

    ngOnInit() {
        this.totalSpaces.set(this.dataService.getTotalSpace(this.userName()));
        this.today.setHours(0, 0, 0, 0);

        // Load ranges data and share with day cell component via service
        const ranges = this.rezervacieData();
        this.ranges.set(ranges);
        this.rangeService.setRanges(ranges);
    }

    /** Get transformed rezervacie data for given user */
    protected rezervacieData(): Range[] {
        return this.dataService.getTransformedRange(this.userName(), this.totalSpaces());
    }

    /** Get the first day of the month for a given index relative to today */
    getMonthForIndex(index: number): Date {
        return new Date(this.today.getFullYear(), this.today.getMonth() + index, 1);
    }

    /** Get the month name in Slovak for a given date */
    getMonthName(date: Date): string {
        const dateString = date.toLocaleString('sk-SK', { month: 'long' });
        return dateString.charAt(0).toUpperCase() + dateString.slice(1);
    }

    getLegendText(color: string): string {
        switch (color) {
            case 'red':
                return "Úplne obsadené";
            case 'yellow':
                return "Vysoké obsadenie";
            case 'blue':
                return "Stredné obsadenie";
            case "green":
                return "Nízke obsadenie";
            case "white":
                return "Žiadne rezervácie";
            default:
                return '';
        }
    }
}
