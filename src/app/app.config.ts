import { ApplicationConfig, importProvidersFrom, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { NbThemeModule, NbDateService } from '@nebular/theme';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { CustomDateService } from './custom-date.service';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideNoopAnimations(),
    { provide: NbDateService, useClass: CustomDateService },
    importProvidersFrom(
      NbThemeModule.forRoot({ name: 'rezervacie-light' })
    )
  ]
};
