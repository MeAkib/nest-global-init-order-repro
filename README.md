# Global module hooks run before the modules it imports

`ConfigModule` is `@Global()` and imports `DbModule`, whose `Db` service
`Config` depends on.

```bash
npm install
npm start
```

## Actual

```
Config.onModuleInit (db connected: false)
Db.onModuleInit
Db.onModuleDestroy
Config.onModuleDestroy (db connected: false)
```

## Expected

```
Db.onModuleInit
Config.onModuleInit (db connected: true)
Config.onModuleDestroy (db connected: true)
Db.onModuleDestroy
```

Removing `@Global()` from `ConfigModule` gives the expected order.
