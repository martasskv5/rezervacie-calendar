import { ChangeDetectionStrategy, Component, computed, effect, inject, input, OnInit, signal } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeSk from '@angular/common/locales/sk';
import { NbCalendarModule, NbCalendarSizeValues, NbCardModule, NbDateService, NbLayoutModule } from '@nebular/theme';
import { CalendarDayCellComponent } from '../calendar-day-cell/calendar-day-cell';
import { CalendarRangeService } from '../calendar-range';
import { CustomDateService } from '../custom-date';
import { DataService } from '../data';
import { Range } from '../models/calendar';

// Register Slovak locale
registerLocaleData(localeSk);

@Component({
    selector: 'rezervacie-calendar-root, [data-calendar-root]',
    imports: [NbLayoutModule, NbCalendarModule, NbCardModule],
    templateUrl: './calendar.html',
    styleUrl: './calendar.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [{ provide: NbDateService, useClass: CustomDateService }],
})
export class RezervacieCalendarComponent implements OnInit {
    protected readonly title = signal('rezervacie-calendar');
    protected readonly dataService = inject(DataService);
    private readonly rangeService = inject(CalendarRangeService);
    protected customDayCellComponent = CalendarDayCellComponent;
    protected ranges = signal<Range[]>([]);
    protected totalSpaces = signal<number>(0);
    today = new Date();
    showNavigation = false;

    // Dynamic
    /** Slug used for accessing reservations in database */
    public readonly slug = input<string>('demo');

    /** Size of the calendar */
    public readonly size = input<NbCalendarSizeValues>('large');

    /** Number of calendars to display (string input) */
    public readonly numberOfCalendarsInput = input<string>('3');
    protected readonly numberOfCalendars = computed(() => Math.max(1, Number(this.numberOfCalendarsInput()) || 1));
    protected readonly calendarIndices = computed(() =>
        Array.from({ length: this.numberOfCalendars() }, (_, i) => i)
    );

    /** Whether to show the bounding month dates (string input) */
    public readonly boundingMonthInput = input<string>('false');
    protected readonly boundingMonth = computed(() => this.boundingMonthInput() === 'true');
    protected readonly boundingMonthComputed = computed(() => this.boundingMonth());

    /** Whether to show the legend (string input) */
    public readonly showLegendInput = input<string>('true');
    protected readonly showLegend = computed(() => this.showLegendInput() === 'true');

    constructor() {
        effect(() => {
            const reservations = this.dataService.getData();
            const totalSpace = this.dataService.totalSpace();

            if (reservations.length === 0 || totalSpace <= 0) {
                return;
            }

            const ranges = this.rezervacieData();
            this.ranges.set(ranges);
            this.rangeService.setRanges(ranges);
        });
    }

    ngOnInit() {
        this.today.setHours(0, 0, 0, 0);

        this.dataService.LoadData(this.slug()).subscribe((data) => {
            console.log('Data loaded in component:', data);
        });

        this.dataService.getTotalSpace();
    }

    /** Get transformed rezervacie data for given user */
    protected rezervacieData(): Range[] {
        return this.dataService.getTransformedRange();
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
                return 'Úplne obsadené';
            case 'yellow':
                return 'Vysoké obsadenie';
            case 'blue':
                return 'Stredné obsadenie';
            case 'green':
                return 'Nízke obsadenie';
            case 'white':
                return 'Žiadne rezervácie';
            default:
                return '';
        }
    }
}
