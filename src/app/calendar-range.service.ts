import { Injectable, signal } from '@angular/core';
import { Range } from './Models/Calendar';

@Injectable({
    providedIn: 'root',
})
export class CalendarRangeService {
    private rangesSignal = signal<Range[]>([]);

    setRanges(ranges: Range[]): void {
        this.rangesSignal.set(ranges);
    }

    getRanges(): Range[] {
        return this.rangesSignal();
    }

    getRangesSignal() {
        return this.rangesSignal.asReadonly();
    }
}
