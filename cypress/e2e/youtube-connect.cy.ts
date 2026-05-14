import { LoginPage } from '../pages/LoginPage';
import { SocialConnectPage } from '../pages/SocialConnectPage';
import { YoutubeConnectPage } from '../pages/YoutubeConnectPage';
import { GoogleAuthPage } from '../pages/GoogleAuthPage';
import { AccountsModal } from '../pages/AccountsModal';
import { YoutubeConfirmPage } from '../pages/YoutubeConfirmPage';

describe('YouTube Social Connect', () => {
  const loginPage = new LoginPage();
  const socialConnectPage = new SocialConnectPage();
  const youtubeConnectPage = new YoutubeConnectPage();
  const googleAuthPage = new GoogleAuthPage();
  const accountsModal = new AccountsModal();
  const youtubeConfirmPage = new YoutubeConfirmPage();

  it('connects a YouTube account and reaches the Confirm details page', () => {
    cy.fixture('youtube-channels').then((channels) => {
      const targetChannel = channels[2];

      loginPage.visit();

      socialConnectPage.visit();
      socialConnectPage.selectYoutube();

      youtubeConnectPage.assertIsLoaded();
      googleAuthPage.mockOAuth();
      youtubeConnectPage.clickConnectButton();

      accountsModal.assertIsLoaded();
      accountsModal.selectByTitle(targetChannel.snippet.title);
      accountsModal.confirm();

      youtubeConfirmPage.assertIsLoaded();
    });
  });
});
