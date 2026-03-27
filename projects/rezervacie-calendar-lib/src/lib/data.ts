import { Injectable, inject, signal, WritableSignal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, of } from 'rxjs';
import { RezervacieData } from './models/rezervacie-data';
import { Range } from './models/calendar';

@Injectable({
    providedIn: 'root',
})
export class DataService {
    private rezervacie: WritableSignal<RezervacieData[]> = signal([]);
    private slug: WritableSignal<string> = signal('demo');
    private http = inject(HttpClient);

    private toUsedSpaces(reservation: RezervacieData): number {
        const primary = Number(reservation.spacesUsed);
        if (Number.isFinite(primary)) {
            return primary;
        }

        const fallback = Number(reservation.spaces);
        return Number.isFinite(fallback) ? fallback : 0;
    }

    private toReservationDate(value: string): Date | null {
        const parsed = new Date(value);
        if (Number.isNaN(parsed.getTime())) {
            return null;
        }

        parsed.setHours(0, 0, 0, 0);
        return parsed;
    }

    private toUtcIsoDate(daysFromToday: number): string {
        const today = new Date();
        const utcDate = new Date(
            Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + daysFromToday)
        );
        return utcDate.toISOString();
    }

    private generateSampleData(): RezervacieData[] {
        const samples: RezervacieData[] = [];

        // Generate reservations - some overlapping, some with gaps
        // Group 1: Overlapping reservations (days 5-15)
        samples.push({
            id: 'sample-1',
            startDate: this.toUtcIsoDate(5),
            endDate: this.toUtcIsoDate(10),
            spacesUsed: 5,
        });
        samples.push({
            id: 'sample-2',
            startDate: this.toUtcIsoDate(8),
            endDate: this.toUtcIsoDate(15),
            spacesUsed: 3,
        });

        // Gap here

        // Group 2: Single reservation (days 25-28)
        samples.push({
            id: 'sample-3',
            startDate: this.toUtcIsoDate(25),
            endDate: this.toUtcIsoDate(28),
            spacesUsed: 10,
        });

        // Gap here

        // Group 3: Multiple overlapping reservations (days 40-55)
        samples.push({
            id: 'sample-4',
            startDate: this.toUtcIsoDate(40),
            endDate: this.toUtcIsoDate(48),
            spacesUsed: 14,
        });
        samples.push({
            id: 'sample-5',
            startDate: this.toUtcIsoDate(45),
            endDate: this.toUtcIsoDate(52),
            spacesUsed: 6,
        });
        samples.push({
            id: 'sample-6',
            startDate: this.toUtcIsoDate(50),
            endDate: this.toUtcIsoDate(55),
            spacesUsed: 2,
        });

        // Gap here

        // Group 4: Two separate non-overlapping reservations
        samples.push({
            id: 'sample-7',
            startDate: this.toUtcIsoDate(70),
            endDate: this.toUtcIsoDate(73),
            spacesUsed: 15,
        });
        samples.push({
            id: 'sample-8',
            startDate: this.toUtcIsoDate(90),
            endDate: this.toUtcIsoDate(95),
            spacesUsed: 12,
        });

        return samples;
    }

    LoadData(slug: string): Observable<RezervacieData[]> {
        const apiUrl = `/api/Reservations/${slug}`;
        let data$: Observable<RezervacieData[]> = this.http.get<RezervacieData[]>(apiUrl).pipe(
            catchError((error) => {
                console.error('Error fetching data from API:', error);
                const sampleData = this.generateSampleData();
                this.rezervacie.set(sampleData);
                return of(sampleData);
            })
        );
        data$.subscribe((data) => {
            console.log('Fetched data:', data);
            this.rezervacie.set(data);
        });
        return data$;
    }

    /** Set the current user name */
    setSlug(slug: string): void {
        this.slug.set(slug);
    }

    /** Fetch rezervacie data for a given user */
    getData(slug: string = this.slug()): RezervacieData[] {
        return this.rezervacie();
    }

    /** Fetch total available space for a single day for a given user */
    getTotalSpace(slug: string = this.slug()): number {
        return 20; // Fixed total space
    }

    /** Get transformed rezervacie data as merged ranges with daily free space */
    getTransformedRange(slug: string = this.slug(), totalSpace: number = this.getTotalSpace(slug)): Range[] {
        const data = this.getData(slug);

        const parsedReservations = data
            .map((reservation) => {
                const start = this.toReservationDate(reservation.startDate);
                const end = this.toReservationDate(reservation.endDate);
                if (!start || !end) {
                    return null;
                }

                return {
                    ...reservation,
                    start,
                    end,
                };
            })
            .filter(
                (reservation): reservation is RezervacieData & { start: Date; end: Date } => reservation !== null
            );

        if (parsedReservations.length === 0) {
            return [];
        }

        const sorted = [...parsedReservations].sort((a, b) => a.start.getTime() - b.start.getTime());

        const merged: Range[] = [];
        let currentRange: Range = {
            start: new Date(sorted[0].start),
            end: new Date(sorted[0].end),
            dailyFreeSpace: [],
        };

        for (let i = 1; i < sorted.length; i++) {
            const reservation = sorted[i];

            if (reservation.start <= currentRange.end) {
                if (reservation.end > currentRange.end) {
                    currentRange.end = new Date(reservation.end);
                }
            } else {
                // Calculate free space for the month containing this range
                currentRange.dailyFreeSpace = this.calculateDailyFreeSpaceForMonth(
                    currentRange.start,
                    currentRange.end,
                    parsedReservations,
                    totalSpace
                );
                merged.push(currentRange);
                currentRange = {
                    start: new Date(reservation.start),
                    end: new Date(reservation.end),
                    dailyFreeSpace: [],
                };
            }
        }

        currentRange.dailyFreeSpace = this.calculateDailyFreeSpaceForMonth(
            currentRange.start,
            currentRange.end,
            parsedReservations,
            totalSpace
        );
        merged.push(currentRange);

        return merged;
    }

    /** Calculate free space for every day in the month(s) spanning the range */
    private calculateDailyFreeSpaceForMonth(
        rangeStart: Date,
        rangeEnd: Date,
        allReservations: Array<RezervacieData & { start: Date; end: Date }>,
        totalSpace: number
    ): number[] {
        // Get the first day of the month containing rangeStart
        const firstDayOfMonth = new Date(rangeStart.getFullYear(), rangeStart.getMonth(), 1);
        firstDayOfMonth.setHours(0, 0, 0, 0);

        // Get the last day of the month containing rangeEnd
        const lastDayOfMonth = new Date(rangeEnd.getFullYear(), rangeEnd.getMonth() + 1, 0);
        lastDayOfMonth.setHours(0, 0, 0, 0);

        const dailyFreeSpace: number[] = [];
        const currentDate = new Date(firstDayOfMonth);

        while (currentDate <= lastDayOfMonth) {
            const usedSpaces = allReservations
                .filter((reservation) => {
                    const resStart = new Date(reservation.start);
                    resStart.setHours(0, 0, 0, 0);
                    const resEnd = new Date(reservation.end);
                    resEnd.setHours(0, 0, 0, 0);
                    return currentDate >= resStart && currentDate <= resEnd;
                })
                .reduce((sum, reservation) => sum + this.toUsedSpaces(reservation), 0);

            const freeSpace = Math.max(0, totalSpace - usedSpaces);
            dailyFreeSpace.push(freeSpace);

            currentDate.setDate(currentDate.getDate() + 1);
        }

        return dailyFreeSpace;
    }
}
