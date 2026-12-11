import { Body, Controller, Headers, HttpCode, HttpException, Param, Post, Req, type RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { Desk2AppService } from './desk2app.service';

// Replace with your own auth (a guard that sets req.user). desk2app only needs a stable user id.
const currentUser = () => ({ id: 'demo-user', name: 'Demo user' });

@Controller()
export class Desk2AppController {
  constructor(private readonly d2a: Desk2AppService) {}

  @Post('desk2app/pair')
  async pair() {
    const user = currentUser();
    return (await this.d2a.client()).pairing.create({ userId: user.id, displayName: user.name }); // { url, code, expiresAt }
  }

  @Post('orders')
  async createOrder(@Body() order: { id: number; ownerId: string; total: string; customer: string }) {
    // save it in your database first
    await (await this.d2a.client()).notifications.send({
      userId: order.ownerId,
      title: `New order #${order.id}`,
      body: `€${order.total} from ${order.customer}`,
      deepLink: `/orders/${order.id}`,
      dedupeKey: `order-${order.id}`,
    });
    return { ok: true };
  }

  @Post('quotes/:id/send')
  async sendQuote(@Param('id') id: string) {
    const approval = await (await this.d2a.client()).approvals.request({
      userId: currentUser().id,
      title: `Send quote ${id}?`,
      body: '€1,250 excl. VAT to Acme BV',
      deepLink: `/quotes/${id}`,
    });
    return { approvalId: approval.id }; // save it with the quote
  }

  @Post('desk2app/webhook')
  @HttpCode(200)
  async webhook(@Req() req: RawBodyRequest<Request>, @Headers('desk2app-signature') signature: string) {
    try {
      // req.rawBody exists because main.ts creates the app with { rawBody: true }
      const event = await this.d2a.verifyWebhook(req.rawBody!.toString('utf8'), signature);
      if (event.type === 'approval.decided' && event.data.decision === 'approve') {
        console.log('approved', event.data.approvalId); // send the quote
      }
      return 'ok';
    } catch {
      throw new HttpException('Invalid signature', 400);
    }
  }
}
