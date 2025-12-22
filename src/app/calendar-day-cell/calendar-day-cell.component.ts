import { Component } from '@angular/core';
import { NbCalendarDayCellComponent, NbDateService, NbTooltipModule } from '@nebular/theme';

@Component({
  selector: 'app-calendar-day-cell',
  template: `<div class="cell-content"><div>{{ day }}</div></div>`,
  styleUrls: ['./calendar-day-cell.component.scss'],
})
export class CalendarDayCellComponent extends NbCalendarDayCellComponent<Date> {
  constructor(protected override dateService: NbDateService<Date>) {
    super(dateService);
  }

  getTooltipText(date: Date): string {
    // Your custom logic to determine tooltip text
    const events = this.getEventsForDate(date);
    return events.length > 0 ? `${events.length} events` : "No events";
  }

  private getEventsForDate(date: Date): any[] {
    // Implement your event fetching logic
    return [];
  }
}