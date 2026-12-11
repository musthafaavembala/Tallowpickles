const GOOGLE_AUTH_ERROR_MESSAGES = {
  'auth/account-exists-with-different-credential':
    'An account already exists with another sign-in method. Sign in with that method first.',
  'auth/cancelled-popup-request': 'A Google sign-in request was cancelled. Try again.',
  'auth/invalid-api-key':
    'Firebase configuration is missing or invalid. Please contact TALLOW support.',
  'auth/invalid-auth-domain':
    'This website is not authorized for Google Sign-In. Contact TALLOW support.',
  'auth/network-request-failed':
    'Google Sign-In could not connect. Check your internet connection and try again.',
  'auth/operation-not-allowed':
    'Google Sign-In is not enabled for this Firebase project. Contact TALLOW support.',
  'auth/popup-blocked':
    'Your browser blocked the Google sign-in window. Allow pop-ups for this website and try again.',
  'auth/popup-closed-by-user': 'Google Sign-In was cancelled.',
  'auth/unauthorized-domain':
    'This website domain is not authorized for Google Sign-In. Contact TALLOW support.',
  'auth/unsupported-persistence-type':
    'This browser cannot keep you signed in. Enable site data or use a supported browser.',
  'auth/web-storage-unsupported':
    'This browser cannot keep you signed in. Enable site data or use a supported browser.',
};

export function getGoogleSignInErrorMessage(error) {
  return (
    GOOGLE_AUTH_ERROR_MESSAGES[error?.code] ||
    'Google Sign-In could not be completed. Please try again.'
  );
}
