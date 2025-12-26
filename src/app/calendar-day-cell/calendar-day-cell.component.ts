import { Component, inject, effect, signal, HostBinding } from '@angular/core';
import { NbCalendarDayCellComponent, NbDateService, NbTooltipModule } from '@nebular/theme';
import { Range } from '../Models/Calendar';
import { CalendarRangeService } from '../calendar-range.service';

@Component({
    selector: 'rezervacie-calendar-day-cell',
    imports: [NbTooltipModule],
    template: `<div 
        class="cell-content"
        [class.blue]="isInRange()"
        [nbTooltip]="getTooltipText(date)" 
        [nbTooltipPlacement]="'top'"><div>{{ day }}</div></div>`,
    styleUrls: ['./calendar-day-cell.component.scss'],
})
export class CalendarDayCellComponent extends NbCalendarDayCellComponent<Date> {
    private rangeService = inject(CalendarRangeService);
    tooltipText = signal<string>('');

    @HostBinding('class.selected')
    @HostBinding('class.blue')
    get hostSelected(): boolean {
        return this.isInRange();
    }

    @HostBinding('class.in-range')
    get hostInRange(): boolean {
        return this.isInRange();
    }

    @HostBinding('class.range-cell')
    get hostRangeCell(): boolean {
        return this.isInRange();
    }

    @HostBinding('class.start')
    get hostStart(): boolean {
        return this.isRangeStart();
    }

    @HostBinding('class.end')
    get hostEnd(): boolean {
        return this.isRangeEnd();
    }

    constructor(protected override dateService: NbDateService<Date>) {
        super(dateService);

        effect(() => {
            this.updateTooltipText();
        });
    }

    private get ranges(): Range[] {
        return this.rangeService.getRanges();
    }

    isInRange(): boolean {
        if (!this.date) return false;
        const cellDate = new Date(this.date);
        cellDate.setHours(0, 0, 0, 0);

        return this.ranges.some(range => {
            const start = new Date(range.start);
            const end = new Date(range.end);
            start.setHours(0, 0, 0, 0);
            end.setHours(0, 0, 0, 0);
            return cellDate >= start && cellDate <= end;
        });
    }

    isRangeStart(): boolean {
        if (!this.date) return false;
        const cellDate = new Date(this.date);
        cellDate.setHours(0, 0, 0, 0);

        return this.ranges.some(range => {
            const start = new Date(range.start);
            start.setHours(0, 0, 0, 0);
            return cellDate.getTime() === start.getTime();
        });
    }

    isRangeEnd(): boolean {
        if (!this.date) return false;
        const cellDate = new Date(this.date);
        cellDate.setHours(0, 0, 0, 0);

        return this.ranges.some(range => {
            const end = new Date(range.end);
            end.setHours(0, 0, 0, 0);
            return cellDate.getTime() === end.getTime();
        });
    }

    getTooltipText(date: Date): string {
        if (!date) return '';
        const cellDate = new Date(date);
        cellDate.setHours(0, 0, 0, 0);

        // Find the range that contains this date
        const matchingRange = this.ranges.find(range => {
            const start = new Date(range.start);
            const end = new Date(range.end);
            start.setHours(0, 0, 0, 0);
            end.setHours(0, 0, 0, 0);
            return cellDate >= start && cellDate <= end;
        });

        if (matchingRange) {
            // Get the first day of the month containing the range start
            const rangeStart = new Date(matchingRange.start);
            rangeStart.setHours(0, 0, 0, 0);
            const firstDayOfMonth = new Date(rangeStart.getFullYear(), rangeStart.getMonth(), 1);
            firstDayOfMonth.setHours(0, 0, 0, 0);
            
            // Calculate the index based on the first day of the month
            const dayOffset = Math.floor((cellDate.getTime() - firstDayOfMonth.getTime()) / (24 * 60 * 60 * 1000));
            const freeSpaces = matchingRange.dailyFreeSpace[dayOffset] ?? 0;
            return `Free spaces: ${freeSpaces}`;
        }

        return `No reservations`;
    }

    private updateTooltipText(): void {
        this.tooltipText.set(this.getTooltipText(this.date));
    }
}