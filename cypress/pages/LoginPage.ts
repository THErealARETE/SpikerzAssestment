import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  visit(): void {
    cy.visit('/', { auth: this.auth });
  }
}
