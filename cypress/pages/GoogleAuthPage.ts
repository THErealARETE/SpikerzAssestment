import { Endpoints } from '../support/endpoints';

export class GoogleAuthPage {
  mockOAuth(): void {
    cy.intercept('GET', Endpoints.google.auth, (req) => {
      const oauthUrl = new URL(req.url);
      const state = oauthUrl.searchParams.get('state') ?? '';
      const rawRedirect = oauthUrl.searchParams.get('redirect_uri') ?? '';
      const redirectUri = rawRedirect ? decodeURIComponent(rawRedirect) : null;
      const scope = oauthUrl.searchParams.get('scope') ?? '';

      if (!redirectUri) {
        // redirect_uri is absent — Spikerz may have changed how it builds the
        // OAuth URL. Throw so the test fails immediately with a clear message
        // rather than hanging until the cy.origin() timeout.
        throw new Error(
          `mockOAuth: no redirect_uri in Google OAuth URL — ${req.url}\n` +
            'Spikerz may have changed how it constructs the OAuth redirect.',
        );
      }

      req.reply({
        statusCode: 302,
        headers: { Location: this.buildCallbackUrl(redirectUri, state, scope) },
      });
    }).as('googleOAuth');

    cy.intercept('POST', Endpoints.google.token, {
      statusCode: 200,
      body: {
        access_token: 'mock_access_token',
        token_type: 'Bearer',
        expires_in: 3600,
        scope: Endpoints.youtube.scopes,
      },
    }).as('googleToken');

    cy.fixture('youtube-channels').then((items) => {
      cy.intercept('GET', Endpoints.youtube.api, {
        statusCode: 200,
        body: { kind: 'youtube#channelListResponse', items },
      }).as('youtubeChannels');
    });
  }

  private buildCallbackUrl(redirectUri: string, state: string, scope: string): string {
    const params = new URLSearchParams({
      state,
      code: 'mock_auth_code',
      iss: Endpoints.google.issuer,
      scope,
    });
    return `${redirectUri}?${params.toString()}`;
  }
}
