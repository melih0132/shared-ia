import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  extractBearerToken,
  validateRegisterInput,
  validateLoginInput,
} from '../src/utils/auth-helpers.js';

describe('extractBearerToken', () => {
  it('extracts a valid Bearer token', () => {
    assert.equal(extractBearerToken('Bearer abc.def.ghi'), 'abc.def.ghi');
  });

  it('returns null for missing or malformed headers', () => {
    assert.equal(extractBearerToken(undefined), null);
    assert.equal(extractBearerToken(''), null);
    assert.equal(extractBearerToken('Basic xyz'), null);
    assert.equal(extractBearerToken('Bearer   '), null);
  });
});

describe('validateRegisterInput', () => {
  it('accepts valid username and password', () => {
    const res = validateRegisterInput({ username: 'melih_01', password: 'password123' });
    assert.equal(res.valid, true);
    assert.equal(res.error, null);
  });

  it('rejects short or invalid usernames', () => {
    assert.equal(validateRegisterInput({ username: 'ab', password: 'password123' }).valid, false);
    assert.equal(validateRegisterInput({ username: 'bad user!', password: 'password123' }).valid, false);
  });

  it('rejects short passwords', () => {
    assert.equal(validateRegisterInput({ username: 'melih_01', password: '123' }).valid, false);
  });
});

describe('validateLoginInput', () => {
  it('accepts non-empty credentials', () => {
    assert.equal(validateLoginInput({ username: 'melih', password: 'secret' }).valid, true);
  });

  it('rejects missing fields', () => {
    assert.equal(validateLoginInput({ username: '', password: 'secret' }).valid, false);
    assert.equal(validateLoginInput({ username: 'melih', password: '' }).valid, false);
  });
});
