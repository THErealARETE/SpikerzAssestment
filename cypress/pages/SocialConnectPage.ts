import { BasePage } from './BasePage';
import { Selectors } from '../support/selectors';

export class SocialConnectPage extends BasePage {
  visit(): void {
    cy.visit('/social-connect/', { auth: this.auth });
    cy.contains(Selectors.socialConnect.youtubeCard).should('be.visible');
  }

  selectYoutube(): void {
    cy.contains(Selectors.socialConnect.youtubeCard).click();
  }

  assertAllPlatformsVisible(): void {
    Selectors.socialConnect.platforms.forEach((platform) => {
      cy.contains(new RegExp(platform, 'i')).should('be.visible');
    });
  }
}
