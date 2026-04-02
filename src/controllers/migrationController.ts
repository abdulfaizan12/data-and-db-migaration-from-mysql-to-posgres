import { Request, Response } from 'express';
import mysqlPool from '../config/mysql';
import pgPool from '../config/postgres';

export const migrateAllData = async (req: Request, res: Response) => {
    const pgClient = await pgPool.connect();
    
    try {
        await pgClient.query('BEGIN');
        const stats: any = {};

        // 1. Migrate Users
        const [users]: any = await mysqlPool.query('SELECT * FROM users');
        for (const user of users) {
            await pgClient.query(`
                INSERT INTO admin_users 
                (id, name, email, email_verified_at, password, remember_token, created_at, updated_at, is_active, deleted_at, is_super_admin)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
                ON CONFLICT (email) DO NOTHING
            `, [user.id, user.name, user.email, user.email_verified_at, user.password, user.remember_token, user.created_at, user.updated_at, user.is_active === 1, user.deleted_at, user.is_super_admin === 1]);
        }
        stats.users = users.length;

        // 2. Migrate Vehicle Models
        const [models]: any = await mysqlPool.query('SELECT * FROM vehicle_models');
        for (const row of models) {
            await pgClient.query(`
                INSERT INTO vehicle_models 
                (id, short_name, name, year, vehicle_model_image, is_active, image_has_parking, "order", deleted_at, created_at, updated_at, color, color_code)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) ON CONFLICT (id) DO NOTHING
            `, [row.id, row.short_name, row.name, row.year, row.vehicle_model_image, row.is_active, row.image_has_parking, row.order, row.deleted_at, row.created_at, row.updated_at, row.color, row.color_code]);
        }
        stats.vehicle_models = models.length;

        // 3. Migrate Cities
        const [cities]: any = await mysqlPool.query('SELECT * FROM cities');
        for (const row of cities) {
            await pgClient.query(`
                INSERT INTO admin_cities 
                (id, name, city_code, combined_name, lat, lng, is_active, "order", created_at, updated_at, deleted_at, address)
                VALUES ($1, $2::jsonb, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) ON CONFLICT (id) DO NOTHING
            `, [row.id, JSON.stringify(row.name), row.city_code, row.combined_name, row.lat, row.lng, row.is_active, row.order, row.created_at, row.updated_at, row.deleted_at, row.address]);
        }
        stats.cities = cities.length;

        // 4. Migrate Timeoffs
        const [timeoffs]: any = await mysqlPool.query('SELECT * FROM timeoffs');
        for (const row of timeoffs) {
            await pgClient.query(`
                INSERT INTO admin_timeoffs 
                (id, name, description, is_active, "order", created_at, updated_at, deleted_at, start_on, end_on)
                VALUES ($1, $2::jsonb, $3::jsonb, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT (id) DO NOTHING
            `, [row.id, JSON.stringify(row.name), JSON.stringify(row.description), row.is_active === 1, row.order, row.created_at, row.updated_at, row.deleted_at, row.start_on, row.end_on]);
        }
        stats.timeoffs = timeoffs.length;

        // NOTE: Isi tarah baqi tables (branches, faqs, services etc.) ke loops bhi is file mein attach kar den.

        await pgClient.query('COMMIT');
        res.status(200).json({ message: 'All migrations completed successfully!', data: stats });
    } catch (error) {
        await pgClient.query('ROLLBACK');
        console.error('Migration Master Error:', error);
        res.status(500).json({ message: 'Failed to complete full migration', error });
    } finally {
        pgClient.release();
    }
};