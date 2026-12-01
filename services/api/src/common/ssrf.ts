import dns from 'node:dns/promises';
import net from 'node:net';

export class SSRFProtection {
  private static readonly BLOCKED_HOSTNAMES = [
    'localhost',
    'metadata.google.internal',
    'instance-data',
    'metadata',
    '169.254.169.254',
  ];

  /**
   * Validates that a target host does not resolve to loopback, link-local,
   * cloud metadata, or private internal IP ranges.
   * Throws Error if host is unsafe.
   */
  public static async validateHost(host: string): Promise<boolean> {
    if (!host || typeof host !== 'string') {
      throw new Error('SSRF Protection: Hostname is required and must be a string');
    }

    const normalizedHost = host.trim().toLowerCase();

    // 1. Direct hostname check
    if (
      this.BLOCKED_HOSTNAMES.includes(normalizedHost) ||
      normalizedHost.endsWith('.internal') ||
      normalizedHost.endsWith('.local') ||
      normalizedHost.endsWith('.lan') ||
      normalizedHost.endsWith('.localhost')
    ) {
      throw new Error(`SSRF Protection: Destination host "${host}" is an internal address`);
    }

    // 2. Reject alternative IP representations (hex, octal, dword)
    if (this.isAlternativeIPRepresentation(normalizedHost)) {
      throw new Error(`SSRF Protection: Destination host "${host}" uses an alternative IP representation (hex/octal/dword)`);
    }

    // 3. Direct IP check
    if (net.isIP(normalizedHost)) {
      if (this.isPrivateOrReservedIP(normalizedHost)) {
        throw new Error(`SSRF Protection: Target IP "${normalizedHost}" is a restricted internal or private address`);
      }
      return true;
    }

    // 4. DNS resolution check (resolve all IPv4 and IPv6 records)
    try {
      const addresses = await dns.lookup(normalizedHost, { all: true });
      if (!addresses || addresses.length === 0) {
        throw new Error(`SSRF Protection: Unable to resolve host "${host}"`);
      }

      for (const record of addresses) {
        if (this.isPrivateOrReservedIP(record.address)) {
          throw new Error(`SSRF Protection: Host "${host}" resolved to private IP "${record.address}"`);
        }
      }
    } catch (err: any) {
      if (err.message && err.message.startsWith('SSRF Protection')) {
        throw err;
      }
      // If DNS resolution fails, host is unreachable or invalid
      throw new Error(`SSRF Protection: Unable to resolve host "${host}": ${err.message}`);
    }

    return true;
  }

  /**
   * Connect-time DNS validation: Creates a net.Socket and verifies the connected IP
   * immediately before sending any payload, defeating Time-of-Check to Time-of-Use (TOCTOU)
   * DNS Rebinding attacks.
   */
  public static async connectSafe(host: string, port: number, timeoutMs = 5000): Promise<net.Socket> {
    await this.validateHost(host);

    return new Promise((resolve, reject) => {
      const socket = net.createConnection({ host, port }, () => {
        const remoteIp = socket.remoteAddress;
        if (!remoteIp || SSRFProtection.isPrivateOrReservedIP(remoteIp)) {
          socket.destroy();
          return reject(new Error(`SSRF Protection: DNS Rebinding attack blocked! Socket connected to restricted remote IP ${remoteIp}`));
        }
        resolve(socket);
      });

      socket.setTimeout(timeoutMs, () => {
        socket.destroy();
        reject(new Error(`SSRF Protection: Connection to ${host}:${port} timed out after ${timeoutMs}ms`));
      });

      socket.on('error', (err) => {
        socket.destroy();
        reject(err);
      });
    });
  }

  /**
   * Detects alternative IP representations like:
   * - 0x7f.0.0.1 (Hexadecimal dotted)
   * - 0x7f000001 (Hexadecimal DWORD)
   * - 0177.0.0.1 (Octal dotted)
   * - 2130706433 (Decimal DWORD)
   */
  public static isAlternativeIPRepresentation(host: string): boolean {
    // Hexadecimal string check (0x...)
    if (/^0x[0-9a-f]+/i.test(host)) return true;

    // Dotted hex or octal (e.g. 0177.0.0.1, 127.0x0.0.1)
    if (/^(0x[0-9a-f]+|0[0-7]+|[0-9]+)\.(0x[0-9a-f]+|0[0-7]+|[0-9]+)\.(0x[0-9a-f]+|0[0-7]+|[0-9]+)\.(0x[0-9a-f]+|0[0-7]+|[0-9]+)$/i.test(host)) {
      if (host.includes('0x') || /\b0[0-7]/.test(host)) {
        return true;
      }
    }

    // Pure numeric integer IP (e.g. 2130706433 which equals 127.0.0.1)
    if (/^\d{8,10}$/.test(host)) {
      const num = parseInt(host, 10);
      if (num >= 0 && num <= 4294967295) return true;
    }

    return false;
  }

  /**
   * Checks whether an IP string belongs to a private, loopback, or cloud metadata network.
   */
  public static isPrivateOrReservedIP(ip: string): boolean {
    if (net.isIPv4(ip)) {
      const parts = ip.split('.').map((p) => parseInt(p, 10));
      if (parts.length !== 4) return true;

      const [a, b] = parts;

      // 0.0.0.0/8
      if (a === 0) return true;
      // 127.0.0.0/8 (Loopback)
      if (a === 127) return true;
      // 10.0.0.0/8 (Private RFC 1918)
      if (a === 10) return true;
      // 172.16.0.0/12 (Private RFC 1918)
      if (a === 172 && b >= 16 && b <= 31) return true;
      // 192.168.0.0/16 (Private RFC 1918)
      if (a === 192 && b === 168) return true;
      // 169.254.0.0/16 (Link-local & Cloud Metadata 169.254.169.254)
      if (a === 169 && b === 254) return true;
      // 100.64.0.0/10 (Carrier-Grade NAT)
      if (a === 100 && b >= 64 && b <= 127) return true;
      // 198.18.0.0/15 (Benchmarking)
      if (a === 198 && (b === 18 || b === 19)) return true;
      // 224.0.0.0/4 (Multicast)
      if (a >= 224 && a <= 239) return true;
      // 240.0.0.0/4 (Reserved)
      if (a >= 240) return true;

      return false;
    }

    if (net.isIPv6(ip)) {
      const norm = ip.toLowerCase();
      // ::1 (Loopback)
      if (norm === '::1' || norm === '0:0:0:0:0:0:0:1' || norm === '::') return true;
      // fc00::/7 (Unique local address)
      if (norm.startsWith('fc') || norm.startsWith('fd')) return true;
      // fe80::/10 (Link-local)
      if (norm.startsWith('fe8') || norm.startsWith('fe9') || norm.startsWith('fea') || norm.startsWith('feb')) return true;
      // ::ffff:127.0.0.1 (IPv4 mapped loopback/private)
      if (norm.includes('::ffff:')) {
        const v4Part = norm.split('::ffff:')[1];
        if (v4Part && net.isIPv4(v4Part)) {
          return this.isPrivateOrReservedIP(v4Part);
        }
        return true;
      }
      return false;
    }

    return true;
  }
}
