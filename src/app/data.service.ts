import { Injectable } from '@angular/core';
import { RezervacieData } from './Models/RezervacieData';
import { Range } from './Models/Calendar';

@Injectable({
    providedIn: 'root',
})
export class DataService {
    private rezervacie: RezervacieData[] = this.generateSampleData();

    private generateSampleData(): RezervacieData[] {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const samples: RezervacieData[] = [];

        // Generate reservations - some overlapping, some with gaps
        // Group 1: Overlapping reservations (days 5-15)
        samples.push({ 
            start: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000), 
            end: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000) 
        });
        samples.push({ 
            start: new Date(today.getTime() + 8 * 24 * 60 * 60 * 1000), 
            end: new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000) 
        });

        // Gap here

        // Group 2: Single reservation (days 25-28)
        samples.push({ 
            start: new Date(today.getTime() + 25 * 24 * 60 * 60 * 1000), 
            end: new Date(today.getTime() + 28 * 24 * 60 * 60 * 1000) 
        });

        // Gap here

        // Group 3: Multiple overlapping reservations (days 40-55)
        samples.push({ 
            start: new Date(today.getTime() + 40 * 24 * 60 * 60 * 1000), 
            end: new Date(today.getTime() + 48 * 24 * 60 * 60 * 1000) 
        });
        samples.push({ 
            start: new Date(today.getTime() + 45 * 24 * 60 * 60 * 1000), 
            end: new Date(today.getTime() + 52 * 24 * 60 * 60 * 1000) 
        });
        samples.push({ 
            start: new Date(today.getTime() + 50 * 24 * 60 * 60 * 1000), 
            end: new Date(today.getTime() + 55 * 24 * 60 * 60 * 1000) 
        });

        // Gap here

        // Group 4: Two separate non-overlapping reservations
        samples.push({ 
            start: new Date(today.getTime() + 70 * 24 * 60 * 60 * 1000), 
            end: new Date(today.getTime() + 73 * 24 * 60 * 60 * 1000) 
        });
        samples.push({ 
            start: new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000), 
            end: new Date(today.getTime() + 95 * 24 * 60 * 60 * 1000) 
        });

        return samples;
    }

    getData(userName: string): RezervacieData[] {
        return this.rezervacie;
    }

    getTotalSpace(userName: string): number {
        return 20; // Fixed total space
    }

    getTransformedRange(userName: string): Range[] {
        const data = this.getData(userName);

        if (data.length === 0) {
            return [];
        }

        // Sort data by start date
        const sorted = [...data].sort((a, b) => a.start.getTime() - b.start.getTime());

        const merged: Range[] = [];
        let currentRange = { start: new Date(sorted[0].start), end: new Date(sorted[0].end) };

        for (let i = 1; i < sorted.length; i++) {
            const reservation = sorted[i];

            // Check if current reservation overlaps or is adjacent to the current range
            if (reservation.start <= currentRange.end) {
                // Merge by extending the end date if necessary
                if (reservation.end > currentRange.end) {
                    currentRange.end = new Date(reservation.end);
                }
            } else {
                // No overlap, push the current range and start a new one
                merged.push(currentRange);
                currentRange = { start: new Date(reservation.start), end: new Date(reservation.end) };
            }
        }

        // Push the last range
        merged.push(currentRange);

        return merged;
    }
   
}
