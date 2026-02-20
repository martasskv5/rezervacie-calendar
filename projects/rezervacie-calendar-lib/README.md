# RezervacieCalendarLib

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.0.0.

## Usage

Install the library in your Angular project using npm:

```bash
npm install @0z6sw/rezervacie-calendar
```

Then, include the library's styles in your global styles file (e.g., `styles.scss`):

```scss
@use '@0z6sw/rezervacie-calendar/styles' as calendar;

// Register calendar theme variables BEFORE nb-install()
@include calendar.register-calendar-theme();

@include nb-install() {
	@include nb-theme-global();

	// Include calendar component styles INSIDE nb-install()
	@include calendar.calendar-styles();
}
```

Then, import the `RezervacieCalendarModule` in your Angular module:

```typescript
import { RezervacieCalendarModule } from '@0z6sw/rezervacie-calendar';

@NgModule({
  imports: [
    RezervacieCalendarModule
  ]
})
export class AppModule { }
```

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the library, run:

```bash
ng build rezervacie-calendar-lib
```

This command will compile your project, and the build artifacts will be placed in the `dist/` directory.

### Publishing the Library

Once the project is built, you can publish your library by following these steps:

1. Navigate to the `dist` directory:
   ```bash
   cd dist/rezervacie-calendar-lib
   ```

2. Run the `npm publish` command to publish your library to the npm registry:
   ```bash
   npm publish
   ```

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
