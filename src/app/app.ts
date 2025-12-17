import { Component, signal, inject, input, OnInit, ElementRef } from '@angular/core';
import { DataService } from './data.service';
import { RezervacieData } from './Models/RezervacieData';

import { NbCalendarModule, NbLayoutModule } from '@nebular/theme';

@Component({
    selector: 'rezervacie-calendar-root, [data-calendar-root]',
    imports: [NbLayoutModule, NbCalendarModule],
    templateUrl: './app.html',
    styleUrl: './app.scss'
})
export class App implements OnInit {
    protected readonly title = signal('rezervacie-calendar');
    protected readonly dataService = inject(DataService);
    private readonly elementRef = inject(ElementRef);

    protected readonly userName = input<string>('');
    protected resolvedUserName = signal<string>('');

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
    }

    protected rezervacieData(): RezervacieData[] {
        return this.dataService.getData(this.resolvedUserName());
    }

    constructor() { }
}
