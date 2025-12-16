import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DataService } from './data.service';
import { RezervacieData } from './Models/RezervacieData';

@Component({
    selector: 'rezervacie-calendar-root',
    imports: [RouterOutlet],
    templateUrl: './app.html',
    styleUrl: './app.scss'
})
export class App {
    protected readonly title = signal('rezervacie-calendar');
    protected readonly dataService = inject(DataService);

    protected rezervacieData(): RezervacieData[] {
        return this.dataService.getData();
    }

    constructor() { console.log(this.rezervacieData()); }
}
