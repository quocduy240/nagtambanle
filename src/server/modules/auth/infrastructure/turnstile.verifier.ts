import type { TurnstileVerifier } from '../application/ports';

export class CloudflareTurnstileVerifier implements TurnstileVerifier {
  constructor(private readonly secretKey?: string) {}

  async verify(token: string | undefined, remoteIp?: string): Promise<boolean> {
    if (!this.secretKey) {
      return true;
    }
    if (!token) {
      return false;
    }

    const formData = new URLSearchParams();
    formData.set('secret', this.secretKey);
    formData.set('response', token);
    if (remoteIp) {
      formData.set('remoteip', remoteIp);
    }

    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    });

    if (!response.ok) {
      return false;
    }

    const data = (await response.json()) as { success?: boolean };
    return Boolean(data.success);
  }
}
