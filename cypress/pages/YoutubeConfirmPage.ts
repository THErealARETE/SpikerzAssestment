import { Selectors } from '../support/selectors';

export class YoutubeConfirmPage {
  assertIsLoaded(): void {
    cy.url().should('include', Selectors.youtubeConfirm.urlPath);
    cy.url().should('include', Selectors.youtubeConfirm.urlParam);
    cy.contains(Selectors.youtubeConfirm.pageTitle).should('be.visible');
    cy.contains(Selectors.youtubeConfirm.heading).should('be.visible');
    cy.contains(Selectors.youtubeConfirm.accountHandle).should('be.visible');
    cy.contains('button', Selectors.youtubeConfirm.nextButton).should('be.visible');
  }

  clickNext(): void {
    cy.contains('button', Selectors.youtubeConfirm.nextButton).should('be.visible').click();
  }
}
