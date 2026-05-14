interface BasicAuth {
  username: string;
  password: string;
}

export abstract class BasePage {
  protected get auth(): BasicAuth {
    const username = Cypress.env('SPIKERZ_USERNAME') as string;
    const password = Cypress.env('SPIKERZ_PASSWORD') as string;

    if (!username || !password) {
      throw new Error('SPIKERZ_USERNAME and SPIKERZ_PASSWORD must be set in .env');
    }

    return { username, password };
  }
}
