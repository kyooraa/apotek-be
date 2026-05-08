import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import * as dotenv from 'dotenv';
import { DataSource, DataSourceOptions } from 'typeorm';

dotenv.config();

console.log('🔍 ENV Check in database.config.ts:');
console.log('- DB_PASSWORD:', process.env.DB_PASSWORD);
console.log('- Type of password:', typeof process.env.DB_PASSWORD);

const postgreConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host:
    process.env.DB_HOST ||
    'ep-dawn-resonance-aq32i6kp-pooler.c-8.us-east-1.aws.neon.tech',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
  username: process.env.DB_USERNAME || 'neondb_owner',
  password: process.env.DB_PASSWORD || 'npg_DjbE6rOl7qhg', // Default fallback
  database: process.env.DB_NAME || 'neondb',
  autoLoadEntities: true,
  entities: [__dirname + '/../**/*.entity.{js,ts}'],
  logging: true,
  synchronize: true, // Set true untuk development
  schema: 'public',
  ssl: process.env.DB_PORT != null ? false : true,
  // Hapus SSL untuk localhost
};

const migrationConfig: DataSourceOptions = {
  type: 'postgres',
  host: process.env.PGHOST,
  port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
  username: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
  entities: ['src/**/*.entity{.ts,.js}'],
  migrations: ['src/migrations/*{.ts,.js}'],
  ssl:
    process.env.PGSSLMODE === 'require' ? { rejectUnauthorized: false } : false,
};

export { postgreConfig };
export const migrationConnectionSource = new DataSource(migrationConfig);
