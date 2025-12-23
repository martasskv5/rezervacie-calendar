import { ApplicationConfig, importProvidersFrom, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { NbThemeModule, NbDateService, NbNativeDateService } from '@nebular/theme';
import { provideAnimations } from '@angular/platform-browser/animations';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideAnimations(),
    { provide: NbDateService, useClass: NbNativeDateService },
    importProvidersFrom(
      NbThemeModule.forRoot({ name: 'default' })
    )
  ]
};
