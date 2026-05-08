import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import * as dotenv from 'dotenv';
import { DataSource, DataSourceOptions } from 'typeorm';

dotenv.config();

console.log('🔍 ENV Check in database.config.ts:');
console.log('- DB_PASSWORD:', process.env.DB_PASSWORD);
console.log('- Type of password:', typeof process.env.DB_PASSWORD);

const postgreConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'Nasgor45', // Default fallback
  database: process.env.DB_NAME || 'BEpiket',
  autoLoadEntities: true,
  entities: [__dirname + '/../**/*.entity.{js,ts}'],
  logging: true,
  synchronize: true, // Set true untuk development
  schema: 'public',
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
