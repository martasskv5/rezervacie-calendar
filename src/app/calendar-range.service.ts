import { Injectable, signal } from '@angular/core';
import { Range } from './Models/Calendar';

@Injectable({
    providedIn: 'root',
})
export class CalendarRangeService {
    private rangesSignal = signal<Range[]>([]);

    /** Set the ranges data */
    setRanges(ranges: Range[]): void {
        this.rangesSignal.set(ranges);
    }

    /** Get the current ranges data */
    getRanges(): Range[] {
        return this.rangesSignal();
    }

    /** Get the ranges signal as readonly */
    getRangesSignal() {
        return this.rangesSignal.asReadonly();
    }
}
