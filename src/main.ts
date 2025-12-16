import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Wait for DOM to be ready and for the root element to exist
function findAndBootstrap() {
  // Look for any of these root elements
  const rootSelectors = [
    'rezervacie-calendar-root',
    '[data-calendar-root]',
    '#calendar-root'
  ];
  
  let rootElement = null;
  for (const selector of rootSelectors) {
    rootElement = document.querySelector(selector);
    if (rootElement) break;
  }
  
  if (!rootElement) {
    // Try again after a short delay (element might be added dynamically)
    console.warn('Root element not found. Checking again in 100ms...');
    setTimeout(findAndBootstrap, 100);
    return;
  }
  
  // Bootstrap the app with the found root element
  bootstrapApplication(App, appConfig)
    .catch((err) => console.error('Bootstrap error:', err));
}

// Start when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', findAndBootstrap);
} else {
  findAndBootstrap();
}
