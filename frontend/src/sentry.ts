import * as Sentry from '@sentry/react';

const isLocalDev = () => /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);

export const initSentry = () => {
  if (!isLocalDev()) {
    Sentry.init({
      dsn: 'https://ec9bc1948e5fa979264ea96691dc2eda@sentry.ameo.design/2',
      integrations: [Sentry.captureConsoleIntegration({ levels: ['error'] })],
      tracesSampleRate: 1,
      ignoreErrors: [/Invalid call to runtime\.sendMessage\(\)/, /Java object is gone/],
    });
  }
};

export const getSentry = () => (isLocalDev() ? null : Sentry);
