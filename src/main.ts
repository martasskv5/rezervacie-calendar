import { createCustomElement } from '@angular/elements';
import { createApplication } from '@angular/platform-browser';
import { RezervacieCalendarComponent } from '@0z6sw/rezervacie-calendar';
import { appConfig } from './app/app.config';

// Create the injector using the app config
createApplication(appConfig)
  .then((app) => {
    // Create and register the custom element with the injector
    const AppElement = createCustomElement(RezervacieCalendarComponent, { injector: app.injector });
    customElements.define('rezervacie-calendar-root', AppElement);
  })
  .catch((err) => console.error('Failed to create application:', err));
