export const Selectors = {
  socialConnect: {
    youtubeCard: /youtube/i,
    platforms: ['Instagram', 'Tiktok', 'Facebook', 'Youtube', 'X', 'Linkedin'] as const,
  },
  youtubeConnect: {
    heading: /connect with youtube/i,
    connectButton: 'app-google-and-youtube-login',
  },
  accountsModal: {
    title: 'Choose accounts to connect',
    selectAll: /select all/i,
    confirmButton: 'Choose',
    container: '[role="dialog"]',
  },
  youtubeConfirm: {
    heading: 'Confirm details',
    pageTitle: /connect with youtube/i,
    urlPath: '/social-connect/youtube',
    urlParam: 'iss=',
    accountHandle: /^@/,
    nextButton: 'Next',
  },
} as const;
