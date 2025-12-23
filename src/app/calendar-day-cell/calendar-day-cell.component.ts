import { Component, inject, effect, signal } from '@angular/core';
import { NbCalendarDayCellComponent, NbDateService, NbTooltipModule } from '@nebular/theme';
import { Range } from '../Models/Calendar';
import { CalendarRangeService } from '../calendar-range.service';

@Component({
    selector: 'rezervacie-calendar-day-cell',
    imports: [NbTooltipModule],
    template: `<div 
        class="cell-content" 
        [class.selected]="isInRange()"
        [class.in-range]="isInRange()"
        [class.range-cell]="isInRange()"
        [class.start]="isRangeStart()"
        [class.end]="isRangeEnd()"
        [nbTooltip]="getTooltipText(date)" 
        [nbTooltipPlacement]="'top'"><div>{{ day }}</div></div>`,
    styleUrls: ['./calendar-day-cell.component.scss'],
})
export class CalendarDayCellComponent extends NbCalendarDayCellComponent<Date> {
    private rangeService = inject(CalendarRangeService);
    tooltipText = signal<string>('');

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
            const dayOfMonth = cellDate.getDate();
            const freeSpaces = matchingRange.dailyFreeSpace[dayOfMonth - 1] ?? 0;
            return `Free spaces: ${freeSpaces}`;
        }

        return '';
    }

    private updateTooltipText(): void {
        this.tooltipText.set(this.getTooltipText(this.date));
    }
}