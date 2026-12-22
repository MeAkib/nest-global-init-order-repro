import 'reflect-metadata';
import {
  Global,
  Injectable,
  Module,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

const calls: string[] = [];

// A regular module, e.g. a database or Redis connection
@Injectable()
class Db implements OnModuleInit, OnModuleDestroy {
  connected = false;
  onModuleInit() {
    this.connected = true;
    calls.push('Db.onModuleInit');
  }
  onModuleDestroy() {
    this.connected = false;
    calls.push('Db.onModuleDestroy');
  }
}

@Module({ providers: [Db], exports: [Db] })
class DbModule {}

// A global module that imports it and depends on it
@Injectable()
class Config implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly db: Db) {}
  onModuleInit() {
    calls.push(`Config.onModuleInit (db connected: ${this.db.connected})`);
  }
  onModuleDestroy() {
    calls.push(`Config.onModuleDestroy (db connected: ${this.db.connected})`);
  }
}

@Global()
@Module({ imports: [DbModule], providers: [Config], exports: [Config] })
class ConfigModule {}

@Module({ imports: [ConfigModule] })
class AppModule {}

const app = await NestFactory.createApplicationContext(AppModule, {
  logger: false,
});
await app.close();

console.log(calls.join('\n'));
