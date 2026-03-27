import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { NbCalendarDayCellComponent, NbDateService, NbTooltipModule } from '@nebular/theme';
import { Range } from '../models/calendar';
import { CalendarRangeService } from '../calendar-range';
import { DataService } from '../data';

// Color scheme for the calendar day cell component
// - Red: 100% booked
// - Yellow: 70-89% booked
// - Blue: 50-69% booked
// - Green: 0-49% booked

@Component({
  selector: 'rezervacie-calendar-day-cell',
  imports: [NbTooltipModule],
  templateUrl: './calendar-day-cell.html',
  styleUrl: './calendar-day-cell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.selected]': 'isInRange()',
    '[class.in-range]': 'isInRange()',
    '[class.range-cell]': 'isInRange()',
    '[class.start]': 'isRangeStart()',
    '[class.end]': 'isRangeEnd()',
    '[class.red]': 'pct >= 90',
    '[class.yellow]': 'pct >= 70 && pct < 90',
    '[class.blue]': 'pct >= 50 && pct < 70',
    '[class.green]': 'pct > 0 && pct < 50',
  },
})
export class CalendarDayCellComponent extends NbCalendarDayCellComponent<Date> {
  private rangeService = inject(CalendarRangeService);
  private dataService = inject(DataService);
  pct: number = 0;
  tooltipText = signal<string>('');

  constructor(protected override dateService: NbDateService<Date>) {
    super(dateService);

    effect(() => {
      this.pct = this.getBookedPercentage(this.date);
      this.updateTooltipText();
    });
  }

  private get ranges(): Range[] {
    return this.rangeService.getRanges();
  }

  private isDateInsideAnyRange(date: Date): boolean {
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);

    return this.ranges.some((range) => {
      const start = new Date(range.start);
      const end = new Date(range.end);
      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);
      return checkDate >= start && checkDate <= end;
    });
  }

  /** Check if the current date is within any of the ranges */
  isInRange(): boolean {
    if (!this.date) return false;
    const cellDate = new Date(this.date);
    cellDate.setHours(0, 0, 0, 0);

    return this.ranges.some((range) => {
      const start = new Date(range.start);
      const end = new Date(range.end);
      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);
      return cellDate >= start && cellDate <= end;
    });
  }

  /** Check if the current date is the start of any range */
  isRangeStart(): boolean {
    if (!this.date) return false;
    const cellDate = new Date(this.date);
    cellDate.setHours(0, 0, 0, 0);

    const previousDay = new Date(cellDate);
    previousDay.setDate(previousDay.getDate() - 1);

    const isStart = this.ranges.some((range) => {
      const start = new Date(range.start);
      start.setHours(0, 0, 0, 0);
      return cellDate.getTime() === start.getTime();
    });

    // Do not mark start on internal boundaries where the previous day is also booked.
    return isStart && !this.isDateInsideAnyRange(previousDay);
  }

  /** Check if the current date is the end of any range */
  isRangeEnd(): boolean {
    if (!this.date) return false;
    const cellDate = new Date(this.date);
    cellDate.setHours(0, 0, 0, 0);

    const nextDay = new Date(cellDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const isEnd = this.ranges.some((range) => {
      const end = new Date(range.end);
      end.setHours(0, 0, 0, 0);
      return cellDate.getTime() === end.getTime();
    });

    // Do not mark end on internal boundaries where the next day is also booked.
    return isEnd && !this.isDateInsideAnyRange(nextDay);
  }

  /** Get the tooltip text for the given date */
  getTooltipText(date: Date): string {
    if (!date) return '';
    const cellDate = new Date(date);
    cellDate.setHours(0, 0, 0, 0);

    // Find the range that contains this date
    const matchingRange = this.ranges.find((range) => {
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
      const dayOffset = Math.floor(
        (cellDate.getTime() - firstDayOfMonth.getTime()) / (24 * 60 * 60 * 1000)
      );
      const freeSpaces = matchingRange.dailyFreeSpace[dayOffset] ?? 0;
      if (freeSpaces === 0) return 'Úplne obsadené';
      return `Voľné miesta: ${freeSpaces}`;
    }

    return 'Žiadne rezervácie';
  }

  /** Update the tooltip text based on the current date */
  private updateTooltipText(): void {
    this.tooltipText.set(this.getTooltipText(this.date));
  }

  /** Calculate the booked percentage for the given date */
  getBookedPercentage(date: Date): number {
    if (!date) return 0;
    const cellDate = new Date(date);
    cellDate.setHours(0, 0, 0, 0);

    // Find the range that contains this date
    const matchingRange = this.ranges.find((range) => {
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
      const dayOffset = Math.floor(
        (cellDate.getTime() - firstDayOfMonth.getTime()) / (24 * 60 * 60 * 1000)
      );
      const freeSpaces = matchingRange.dailyFreeSpace[dayOffset] ?? 0;
      const totalSpaces = this.dataService.totalSpace();
      const bookedSpaces = totalSpaces - freeSpaces;
      return (bookedSpaces / totalSpaces) * 100;
    }
    return 0;
  }
}
