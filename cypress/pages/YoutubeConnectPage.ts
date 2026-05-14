import { Selectors } from '../support/selectors';

export class YoutubeConnectPage {
  assertIsLoaded(): void {
    cy.contains(Selectors.youtubeConnect.heading).should('be.visible');
  }

  assertConnectButtonVisible(): void {
    cy.get(Selectors.youtubeConnect.connectButton).should('be.visible');
  }

  assertTermsAccepted(): void {
    cy.get('input[type="checkbox"]').should('be.checked');
  }

  clickConnectButton(): void {
    cy.get(Selectors.youtubeConnect.connectButton)
      .should('be.visible')
      .find('button')
      .first()
      .click();
  }
}
