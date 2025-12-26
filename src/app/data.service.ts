import { Injectable } from '@angular/core';
import { RezervacieData } from './Models/RezervacieData';
import { Range } from './Models/Calendar';

@Injectable({
    providedIn: 'root',
})
export class DataService {
    private rezervacie: RezervacieData[] = this.generateSampleData();
    private userName: string = 'demo';

    private generateSampleData(): RezervacieData[] {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const samples: RezervacieData[] = [];

        // Generate reservations - some overlapping, some with gaps
        // Group 1: Overlapping reservations (days 5-15)
        samples.push({
            start: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000),
            end: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000),
            spaces: 5
        });
        samples.push({
            start: new Date(today.getTime() + 8 * 24 * 60 * 60 * 1000),
            end: new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000),
            spaces: 3
        });

        // Gap here

        // Group 2: Single reservation (days 25-28)
        samples.push({
            start: new Date(today.getTime() + 25 * 24 * 60 * 60 * 1000),
            end: new Date(today.getTime() + 28 * 24 * 60 * 60 * 1000),
            spaces: 10
        });

        // Gap here

        // Group 3: Multiple overlapping reservations (days 40-55)
        samples.push({
            start: new Date(today.getTime() + 40 * 24 * 60 * 60 * 1000),
            end: new Date(today.getTime() + 48 * 24 * 60 * 60 * 1000),
            spaces: 14
        });
        samples.push({
            start: new Date(today.getTime() + 45 * 24 * 60 * 60 * 1000),
            end: new Date(today.getTime() + 52 * 24 * 60 * 60 * 1000),
            spaces: 6
        });
        samples.push({
            start: new Date(today.getTime() + 50 * 24 * 60 * 60 * 1000),
            end: new Date(today.getTime() + 55 * 24 * 60 * 60 * 1000),
            spaces: 2
        });

        // Gap here

        // Group 4: Two separate non-overlapping reservations
        samples.push({
            start: new Date(today.getTime() + 70 * 24 * 60 * 60 * 1000),
            end: new Date(today.getTime() + 73 * 24 * 60 * 60 * 1000),
            spaces: 15
        });
        samples.push({
            start: new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000),
            end: new Date(today.getTime() + 95 * 24 * 60 * 60 * 1000),
            spaces: 12
        });

        return samples;
    }

    /** Set the current user name */
    setUserName(userName: string) {
        this.userName = userName;
    }

    /** Fetch rezervacie data for a given user */
    getData(userName: string = this.userName): RezervacieData[] {
        return this.rezervacie;
    }

    /** Fetch total available space for a single day for a given user */
    getTotalSpace(userName: string = this.userName): number {
        return 20; // Fixed total space
    }

    /** Get transformed rezervacie data as merged ranges with daily free space */
    getTransformedRange(userName: string = this.userName, totalSpace: number = this.getTotalSpace(userName)): Range[] {
        const data = this.getData(userName);

        if (data.length === 0) {
            return [];
        }

        const sorted = [...data].sort((a, b) => a.start.getTime() - b.start.getTime());

        const merged: Range[] = [];
        let currentRange: Range = {
            start: new Date(sorted[0].start),
            end: new Date(sorted[0].end),
            dailyFreeSpace: []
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
                    data,
                    totalSpace
                );
                merged.push(currentRange);
                currentRange = {
                    start: new Date(reservation.start),
                    end: new Date(reservation.end),
                    dailyFreeSpace: []
                };
            }
        }

        currentRange.dailyFreeSpace = this.calculateDailyFreeSpaceForMonth(
            currentRange.start,
            currentRange.end,
            data,
            totalSpace
        );
        merged.push(currentRange);

        return merged;
    }

    /** Calculate free space for every day in the month(s) spanning the range */
    private calculateDailyFreeSpaceForMonth(rangeStart: Date, rangeEnd: Date, allReservations: RezervacieData[], totalSpace: number): number[] {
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
                .filter(reservation => {
                    const resStart = new Date(reservation.start);
                    resStart.setHours(0, 0, 0, 0);
                    const resEnd = new Date(reservation.end);
                    resEnd.setHours(0, 0, 0, 0);
                    return currentDate >= resStart && currentDate <= resEnd;
                })
                .reduce((sum, reservation) => sum + reservation.spaces, 0);

            const freeSpace = Math.max(0, totalSpace - usedSpaces);
            dailyFreeSpace.push(freeSpace);

            currentDate.setDate(currentDate.getDate() + 1);
        }

        return dailyFreeSpace;
    }

}
