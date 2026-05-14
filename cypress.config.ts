import { defineConfig } from 'cypress';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  e2e: {
    baseUrl: 'https://demo.spikerz.com',
    supportFile: false,
    chromeWebSecurity: false,
    video: true,
    screenshotOnRunFailure: true,
    defaultCommandTimeout: 30000,
    pageLoadTimeout: 90000,
    setupNodeEvents(on, config) {
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.family === 'chromium') {
          launchOptions.args.push('--disable-blink-features=AutomationControlled');
          launchOptions.args.push('--no-sandbox');
          launchOptions.args.push('--disable-setuid-sandbox');
        }
        return launchOptions;
      });
      return config;
    },
  },
  env: {
    SPIKERZ_USERNAME: process.env.SPIKERZ_USERNAME,
    SPIKERZ_PASSWORD: process.env.SPIKERZ_PASSWORD,
  },
});
