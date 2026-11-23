/**
 * SWORDNEX MAIL — DKIM KEY GENERATOR
 * SwordNex Technologies Private Limited
 * Generates 2048-bit RSA keypair formatted for Stalwart Mail Server and DNS TXT records.
 */

import { generateKeyPairSync } from 'crypto';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

export function generateDkimKeyPair(domain, selector = 'swordnex') {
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

  // Extract base64 public key body for DNS TXT record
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

// CLI usage support
if (process.argv[1]?.endsWith('generate-dkim.js')) {
  const domain = process.argv[2] || 'swordnex.com';
  const selector = process.argv[3] || 'swordnex';
  console.log(`Generating DKIM keys for domain: ${domain} (selector: ${selector})...`);
  
  const result = generateDkimKeyPair(domain, selector);
  const outDir = join(process.cwd(), 'infrastructure', 'stalwart', 'dkim');
  if (!existsSync(outDir)) {
    mkdirSync(outDir, { recursive: true });
  }

  writeFileSync(join(outDir, `${domain}.key`), result.privateKey);
  writeFileSync(join(outDir, `${domain}.pub`), result.publicKey);
  console.log(`✓ Keys written to ${outDir}`);
  console.log(`DNS TXT Host:  ${result.dnsRecord.host}`);
  console.log(`DNS TXT Value: ${result.dnsRecord.value}`);
}
