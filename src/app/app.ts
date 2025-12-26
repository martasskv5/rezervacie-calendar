import { Component, signal, inject, input, OnInit, computed } from '@angular/core';
import { DataService } from './data.service';
import { Range } from './Models/Calendar';
import { CalendarDayCellComponent } from './calendar-day-cell/calendar-day-cell.component';
import { CalendarRangeService } from './calendar-range.service';

import { NbCalendarModule, NbLayoutModule, NbTooltipModule, NbOverlayModule, NbCalendarSizeValues } from '@nebular/theme';

@Component({
    selector: 'rezervacie-calendar-root, [data-calendar-root]',
    imports: [NbLayoutModule, NbCalendarModule, NbTooltipModule, NbOverlayModule],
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

    ngOnInit() {
        // Get userName from input property (passed via Angular)
        // let resolvedName = this.userName() || 'demo';

        // this.resolvedUserName.set(resolvedName);
        this.totalSpaces.set(this.dataService.getTotalSpace(this.userName()));
        this.today.setHours(0, 0, 0, 0);

        // Load ranges data and share with day cell component via service
        const ranges = this.rezervacieData();
        this.ranges.set(ranges);
        this.rangeService.setRanges(ranges);
        // console.log(ranges);
        // console.log(this.size());
        // console.log(this.calendarIndices());
    }

    protected rezervacieData(): Range[] {
        return this.dataService.getTransformedRange(this.userName(), this.totalSpaces());
    }

    getMonthForIndex(index: number): Date {
        return new Date(this.today.getFullYear(), this.today.getMonth() + index, 1);
    }

    getMonthName(date: Date): string {
        const dateString = date.toLocaleString('sk-SK', { month: 'long' });
        return dateString.charAt(0).toUpperCase() + dateString.slice(1);
    }
}
