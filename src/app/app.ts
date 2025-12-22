import { Component, signal, inject, input, OnInit, AfterViewInit, ElementRef } from '@angular/core';
import { DataService } from './data.service';
import { RezervacieData } from './Models/RezervacieData';
import { Range } from './Models/Calendar';

import { NbCalendarModule, NbLayoutModule } from '@nebular/theme';

@Component({
    selector: 'rezervacie-calendar-root, [data-calendar-root]',
    imports: [NbLayoutModule, NbCalendarModule],
    templateUrl: './app.html',
    styleUrl: './app.scss'
})
export class App implements OnInit, AfterViewInit {
    protected readonly title = signal('rezervacie-calendar');
    protected readonly dataService = inject(DataService);
    private readonly elementRef = inject(ElementRef);

    protected readonly userName = input<string>('');
    protected resolvedUserName = signal<string>('');
    today = new Date();
    showNavigation = false;
    boundingMonth = false;

    ngOnInit() {
        // Get userName from input property (passed via Angular)
        let resolvedName = this.userName();

        // If not provided via input, try to get from element attributes
        if (!resolvedName) {
            const element = this.elementRef.nativeElement;
            resolvedName = element.getAttribute('user-name') ||
                element.getAttribute('data-user-name') ||
                element.getAttribute('userName') ||
                'demo';
        }

        this.resolvedUserName.set(resolvedName);
        this.today.setHours(0, 0, 0, 0);
    }

    ngAfterViewInit() {
        // Wait for the calendar to render
        setTimeout(() => {
            const calendarElements = this.elementRef.nativeElement.querySelectorAll('nb-calendar');

            if (calendarElements.length > 0) {
                // Remove existing highlights
                calendarElements.forEach((calendarElement: HTMLElement) => {
                    const dayCells = calendarElement.querySelectorAll('nb-calendar-day-cell');
                    dayCells.forEach((cell: Element) => {
                        cell.classList.remove('selected');
                    });
                });

                const ranges = this.rezervacieData();

                // Highlight ranges on each calendar with appropriate month offset
                ranges.forEach(range => {
                    this.highlightRange(range.start, range.end, calendarElements[0], 0); // Current month
                    if (calendarElements[1]) {
                        this.highlightRange(range.start, range.end, calendarElements[1], 1); // Next month
                    }
                    if (calendarElements[2]) {
                        this.highlightRange(range.start, range.end, calendarElements[2], 2); // Month after next
                    }
                });
            }
        }, 100);
    }

    get currentMonth(): Date {
        return new Date(this.today.getFullYear(), this.today.getMonth(), 1);
    }

    get nextMonth(): Date {
        return new Date(this.today.getFullYear(), this.today.getMonth() + 1, 1);
    }

    get monthAfterNext(): Date {
        return new Date(this.today.getFullYear(), this.today.getMonth() + 2, 1);
    }

    protected rezervacieData(): Range[] {
        return this.dataService.getTransformedRange(this.resolvedUserName());
    }

    // Highlight range on calendar based on rezervacieData
    protected highlightRange(start: Date, end: Date, calendarElement: HTMLElement, monthOffset: number = 0): void {
        // Calculate the target month based on offset
        const targetMonth = new Date(this.today);
        targetMonth.setMonth(this.today.getMonth() + monthOffset);
        targetMonth.setDate(1);
        targetMonth.setHours(0, 0, 0, 0);

        const targetYear = targetMonth.getFullYear();
        const targetMonthNum = targetMonth.getMonth();

        // Get first and last day of the target month
        const firstDayOfMonth = new Date(targetYear, targetMonthNum, 1);
        const lastDayOfMonth = new Date(targetYear, targetMonthNum + 1, 0);

        // Check if range overlaps with the target month
        if (end < firstDayOfMonth || start > lastDayOfMonth) {
            // Range is outside this month, skip it
            return;
        }

        // Get all day cells
        const dayCells = calendarElement.querySelectorAll('nb-calendar-day-cell');

        dayCells.forEach((cell: Element) => {
            const cellElement = cell as HTMLElement;
            const dayText = cellElement.querySelector(".cell-content")?.textContent?.trim();

            if (dayText) {
                const dayNumber = parseInt(dayText, 10);

                if (!isNaN(dayNumber)) {
                    // Construct the full date for this cell
                    const cellDate = new Date(targetYear, targetMonthNum, dayNumber);
                    cellDate.setHours(0, 0, 0, 0);

                    // Check if this date falls within the range
                    if (cellDate >= start && cellDate <= end) {
                        cell.classList.add('selected', 'in-range', 'range-cell');

                        // Check for start and end dates
                        if (cellDate.getTime() === start.getTime()) {
                            cell.classList.add('start');
                        }
                        if (cellDate.getTime() === end.getTime()) {
                            cell.classList.add('end');
                        }
                    }
                }
            }
        });
    }
}
