import { Injectable } from '@angular/core';
import { RezervacieData } from './Models/RezervacieData';

@Injectable({
    providedIn: 'root',
})
export class DataService {
    private rezervacie: RezervacieData[] = this.generateSampleData();

    private generateSampleData(): RezervacieData[] {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const samples: RezervacieData[] = [];

        // Generate 10 random reservations around current date
        for (let i = -5; i < 5; i++) {
            const reservationDate = new Date(today);
            reservationDate.setDate(today.getDate() + i);

            const duration = Math.floor(Math.random() * 6) + 3; // 3-8 days duration

            const start = new Date(reservationDate);
            start.setHours(0, 0, 0, 0);

            const end = new Date(start);
            end.setDate(start.getDate() + duration);

            samples.push({ start, end });
        }

        return samples;
    }

    getData(userName: string): RezervacieData[] {
        return this.rezervacie;
    }

}
