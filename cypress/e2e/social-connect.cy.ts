import { LoginPage } from '../pages/LoginPage';
import { SocialConnectPage } from '../pages/SocialConnectPage';
import { YoutubeConnectPage } from '../pages/YoutubeConnectPage';

describe('Social Connect', () => {
  const loginPage = new LoginPage();
  const socialConnectPage = new SocialConnectPage();
  const youtubeConnectPage = new YoutubeConnectPage();

  it('rejects unauthenticated access to the social connect page', () => {
    cy.request({
      url: `${Cypress.config('baseUrl')}/social-connect/`,
      failOnStatusCode: false,
    }).its('status').should('eq', 401);
  });

  describe('Platform selection', () => {
    beforeEach(() => {
      loginPage.visit();
      socialConnectPage.visit();
    });

    it('displays all supported platform cards', () => {
      socialConnectPage.assertAllPlatformsVisible();
    });

    it('navigates to the YouTube connect page when Youtube is selected', () => {
      socialConnectPage.selectYoutube();
      youtubeConnectPage.assertIsLoaded();
    });
  });

  describe('YouTube connect page', () => {
    beforeEach(() => {
      loginPage.visit();
      socialConnectPage.visit();
      socialConnectPage.selectYoutube();
      youtubeConnectPage.assertIsLoaded();
    });

    it('renders the connect button with terms pre-accepted', () => {
      youtubeConnectPage.assertConnectButtonVisible();
      youtubeConnectPage.assertTermsAccepted();
    });
  });
});
