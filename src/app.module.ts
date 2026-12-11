import { Module } from '@nestjs/common';
import { Desk2AppController } from './desk2app.controller';
import { Desk2AppService } from './desk2app.service';

@Module({ controllers: [Desk2AppController], providers: [Desk2AppService] })
export class AppModule {}
