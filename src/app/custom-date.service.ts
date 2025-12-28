import { Injectable } from '@angular/core';
import { NbNativeDateService } from '@nebular/theme';

@Injectable()
export class CustomDateService extends NbNativeDateService {
    override getDayOfWeekNames(style: 'long' | 'short' | 'narrow' = 'short'): string[] {
        // Return Slovak day names starting from Monday
        const locale = 'sk-SK';
        const format: Intl.DateTimeFormatOptions = { weekday: style };
        
        // Create dates for a week starting from Monday (2023-01-02 was Monday)
        const weekStart = new Date();
        const dayNames: string[] = [];
        
        for (let i = 0; i < 7; i++) {
            const date = new Date(weekStart);
            date.setDate(weekStart.getDate() + i);
            const dayName = date.toLocaleDateString(locale, format);
            // Capitalize first letter
            dayNames.push(dayName.charAt(0).toUpperCase() + dayName.slice(1));
        }
        
        return dayNames;
    }
}
