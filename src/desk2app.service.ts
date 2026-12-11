import { Injectable } from '@nestjs/common';
import type { Desk2App } from '@desk2app/sdk';

@Injectable()
export class Desk2AppService {
  // @desk2app/sdk is an ES module, so a CommonJS Nest app loads it with import().
  // Server-only. Reads DESK2APP_API_KEY from the environment.
  private readonly sdk = import('@desk2app/sdk');
  private clientPromise?: Promise<Desk2App>;

  client(): Promise<Desk2App> {
    return (this.clientPromise ??= this.sdk.then((m) => new m.Desk2App()));
  }

  async verifyWebhook(rawBody: string, signature: string | undefined) {
    const { verifyWebhook } = await this.sdk;
    return verifyWebhook(rawBody, signature, process.env.DESK2APP_WEBHOOK_SECRET!);
  }
}
