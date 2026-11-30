import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { ProductEntity } from '../products/infrastructure/product.entity';
import { CustomerEntity } from '../customers/infrastructure/customer.entity';
import { TransactionEntity } from '../transactions/infrastructure/transaction.entity';
import { DeliveryEntity } from '../deliveries/infrastructure/delivery.entity';

config({
  path: process.env.ENV_FILE || ['.env', '../.env'],
});

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true',
  entities: [ProductEntity, CustomerEntity, TransactionEntity, DeliveryEntity],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
});
