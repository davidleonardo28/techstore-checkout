import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProducts1795911408013 implements MigrationInterface {
  name = 'CreateProducts1795911408013';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "products" ("id" SERIAL NOT NULL, "name" character varying(100) NOT NULL, "description" text NOT NULL, "price_in_cents" integer NOT NULL, "stock" integer NOT NULL DEFAULT '0', "image_url" character varying(255) NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "CHK_products_price" CHECK ("price_in_cents" > 0), CONSTRAINT "CHK_products_stock" CHECK ("stock" >= 0), CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`
  INSERT INTO products
    (name, description, price_in_cents, stock, image_url)
  VALUES
    (
      'Wireless Headphones',
      'Bluetooth 5.3 wireless headphones',
      15990000,
      10,
      '/images/headphones.webp'
    ),
    (
      'Mechanical Keyboard',
      'Mechanical keyboard with RGB lighting',
      18990000,
      8,
      '/images/keyboard.webp'
    ),
    (
      'Wireless Mouse',
      'Ergonomic wireless mouse',
      7990000,
      15,
      '/images/mouse.webp'
    )
`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "products"`);
  }
}
