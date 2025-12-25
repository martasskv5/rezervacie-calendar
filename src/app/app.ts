import { Component, signal, inject, input, OnInit, computed } from '@angular/core';
import { DataService } from './data.service';
import { RezervacieData } from './Models/RezervacieData';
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

    protected readonly userName = input<string>('demo');
    // protected resolvedUserName = signal<string>('');
    protected readonly size = input<NbCalendarSizeValues>('large');
    protected readonly numberOfCalendars = input<number>(3);
    protected readonly calendarIndices = computed(() =>
        Array.from({ length: this.numberOfCalendars() }, (_, i) => i)
    );
    protected totalSpaces = signal<number>(0);
    today = new Date();
    showNavigation = false;
    boundingMonth = false;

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

    }

    protected rezervacieData(): Range[] {
        return this.dataService.getTransformedRange(this.userName(), this.totalSpaces());
    }

    getMonthForIndex(index: number): Date {
        return new Date(this.today.getFullYear(), this.today.getMonth() + index, 1);
    }
}
