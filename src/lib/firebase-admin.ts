import { initializeApp, getApps, getApp, cert } from "firebase-admin/app";

let app;

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);

  if (getApps().length === 0) {
    app = initializeApp({
      credential: cert(serviceAccount),
    });
  } else {
    app = getApp();
  }
} else {
  // Mock app for environments where service account is not available
  app = {
    auth: () => ({
      verifySessionCookie: () => Promise.reject("Service account not configured."),
    }),
  };
}

export { app };
