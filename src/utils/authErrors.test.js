import assert from 'node:assert/strict';
import test from 'node:test';
import { getGoogleSignInErrorMessage } from './authErrors.js';

test('explains unauthorized Firebase domains and disabled Google providers', () => {
  assert.match(
    getGoogleSignInErrorMessage({ code: 'auth/unauthorized-domain' }),
    /domain is not authorized/
  );
  assert.match(
    getGoogleSignInErrorMessage({ code: 'auth/operation-not-allowed' }),
    /not enabled/
  );
});

test('explains popup and browser persistence problems without exposing raw errors', () => {
  assert.match(
    getGoogleSignInErrorMessage({ code: 'auth/popup-blocked' }),
    /Allow pop-ups/
  );
  assert.match(
    getGoogleSignInErrorMessage({ code: 'auth/web-storage-unsupported' }),
    /cannot keep you signed in/
  );
  assert.doesNotMatch(
    getGoogleSignInErrorMessage({ code: 'auth/unknown', message: 'private details' }),
    /private details/
  );
});
