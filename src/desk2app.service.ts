import { Injectable } from '@nestjs/common';
import { Desk2App, verifyWebhook } from '@desk2app/sdk';

@Injectable()
export class Desk2AppService {
  // Server-only. Reads DESK2APP_API_KEY from the environment.
  readonly client = new Desk2App();

  verifyWebhook(rawBody: string, signature: string | undefined) {
    return verifyWebhook(rawBody, signature, process.env.DESK2APP_WEBHOOK_SECRET!);
  }
}
