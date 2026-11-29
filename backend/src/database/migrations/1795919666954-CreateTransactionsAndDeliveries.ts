import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTransactionsAndDeliveries1795919666954 implements MigrationInterface {
    name = 'CreateTransactionsAndDeliveries1795919666954'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "transactions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "product_id" integer NOT NULL, "customer_id" uuid NOT NULL, "reference" character varying NOT NULL, "provider_transaction_id" character varying, "product_amount" integer NOT NULL, "base_fee" integer NOT NULL, "delivery_fee" integer NOT NULL, "total_amount" integer NOT NULL, "currency" character varying NOT NULL DEFAULT 'COP', "status" character varying NOT NULL DEFAULT 'PENDING', "delivery_address" character varying NOT NULL, "delivery_city" character varying NOT NULL, "delivery_department" character varying NOT NULL, "stock_reserved" boolean NOT NULL DEFAULT false, "payment_started_at" TIMESTAMP, "access_token_hash" character varying(64) NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_dd85cc865e0c3d5d4be095d3f3f" UNIQUE ("reference"), CONSTRAINT "UQ_fee05835e34e119397b8b90fe1e" UNIQUE ("provider_transaction_id"), CONSTRAINT "PK_a219afd8dd77ed80f5a862f1db9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "deliveries" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "transaction_id" uuid NOT NULL, "status" character varying(20) NOT NULL DEFAULT 'PENDING', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "REL_e7b05ec8e2e60b4c3fea6cbc0b" UNIQUE ("transaction_id"), CONSTRAINT "PK_a6ef225c5c5f0974e503bfb731f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "transactions" ADD CONSTRAINT "FK_8d5b2e87f2129081ebacc894f8f" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "transactions" ADD CONSTRAINT "FK_6f09843c214f21a462b54b11e8d" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "deliveries" ADD CONSTRAINT "FK_e7b05ec8e2e60b4c3fea6cbc0bc" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "deliveries" DROP CONSTRAINT "FK_e7b05ec8e2e60b4c3fea6cbc0bc"`);
        await queryRunner.query(`ALTER TABLE "transactions" DROP CONSTRAINT "FK_6f09843c214f21a462b54b11e8d"`);
        await queryRunner.query(`ALTER TABLE "transactions" DROP CONSTRAINT "FK_8d5b2e87f2129081ebacc894f8f"`);
        await queryRunner.query(`DROP TABLE "deliveries"`);
        await queryRunner.query(`DROP TABLE "transactions"`);
    }

}
