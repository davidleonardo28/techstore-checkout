import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { ProductEntity } from '../products/infrastructure/product.entity';

config({ path: ['.env', '../.env'] });

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [ProductEntity],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
});
