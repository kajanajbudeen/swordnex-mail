/**
 * SWORDNEX MAIL — DKIM CRYPTOGRAPHIC KEY GENERATOR
 * SwordNex Technologies Private Limited
 */

import { generateKeyPairSync } from 'node:crypto';

export interface IDkimKeyPairResult {
  domain: string;
  selector: string;
  privateKey: string;
  publicKey: string;
  publicKeyClean: string;
  dnsRecord: {
    type: 'TXT';
    host: string;
    value: string;
  };
}

export function generateDkimKeyPair(domain: string, selector = 'swordnex'): IDkimKeyPairResult {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: 'spki',
      format: 'pem',
    },
    privateKeyEncoding: {
      type: 'pkcs8',
      format: 'pem',
    },
  });

  const publicKeyClean = publicKey
    .replace('-----BEGIN PUBLIC KEY-----', '')
    .replace('-----END PUBLIC KEY-----', '')
    .replace(/[\r\n]/g, '')
    .trim();

  const dnsTxtRecord = `v=DKIM1; k=rsa; p=${publicKeyClean}`;

  return {
    domain,
    selector,
    privateKey,
    publicKey,
    publicKeyClean,
    dnsRecord: {
      type: 'TXT',
      host: `${selector}._domainkey.${domain}`,
      value: dnsTxtRecord,
    },
  };
}
