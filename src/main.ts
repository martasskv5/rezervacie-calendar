import { createCustomElement } from '@angular/elements';
import { createApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';

// Create the injector using the app config
createApplication(appConfig)
  .then((app) => {
    // Create and register the custom element with the injector
    const AppElement = createCustomElement(App, { injector: app.injector });
    customElements.define('rezervacie-calendar-root', AppElement);
  })
  .catch((err) => console.error('Failed to create application:', err));
