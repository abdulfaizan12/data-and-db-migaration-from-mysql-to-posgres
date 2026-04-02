import { Request, Response } from 'express';
import pgPool from '../config/postgres';

export const createTables = async (req: Request, res: Response) => {
    const client = await pgPool.connect();
    try {
        await client.query('BEGIN');

        // 1. admin_users
        await client.query(`
            CREATE TABLE IF NOT EXISTS admin_users (
                id BIGSERIAL PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                email_verified_at TIMESTAMP,
                password TEXT NOT NULL,
                remember_token TEXT,
                created_at TIMESTAMP,
                updated_at TIMESTAMP,
                is_active BOOLEAN DEFAULT TRUE,
                deleted_at TIMESTAMP,
                is_super_admin BOOLEAN DEFAULT FALSE
            );
        `);

        // 2. vehicle_models
        await client.query(`
            CREATE TABLE IF NOT EXISTS vehicle_models (
                id BIGSERIAL PRIMARY KEY,
                short_name JSONB,
                name JSONB,
                year VARCHAR(255),
                vehicle_model_image VARCHAR(255),
                is_active SMALLINT DEFAULT 1,
                image_has_parking SMALLINT,
                "order" INTEGER,
                deleted_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW(),
                color VARCHAR(255),
                color_code VARCHAR(255)
            );
        `);

        // 3. admin_cities
        await client.query(`
            CREATE TABLE IF NOT EXISTS admin_cities (
                id BIGSERIAL PRIMARY KEY,
                name JSONB NOT NULL,
                city_code INTEGER NOT NULL,
                combined_name VARCHAR NOT NULL,
                lat DECIMAL NOT NULL,
                lng DECIMAL NOT NULL,
                is_active SMALLINT NOT NULL DEFAULT 1,
                "order" INTEGER,
                created_at TIMESTAMP,
                updated_at TIMESTAMP,
                deleted_at TIMESTAMP,
                address TEXT
            );
        `);

        // 4. admin_timeoffs
        await client.query(`
            CREATE TABLE IF NOT EXISTS admin_timeoffs (
                id BIGSERIAL PRIMARY KEY,
                name JSONB NOT NULL,
                description JSONB NOT NULL,
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                "order" INTEGER,
                created_at TIMESTAMP,
                updated_at TIMESTAMP,
                deleted_at TIMESTAMP,
                start_on TIMESTAMP,
                end_on TIMESTAMP
            );
        `);

        // 5. admin_branches
        await client.query(`
            CREATE TABLE IF NOT EXISTS admin_branches (
                id BIGSERIAL PRIMARY KEY,
                name JSON,
                branch_code VARCHAR(255),
                city_id INTEGER DEFAULT 55,
                lng DECIMAL(12, 8),
                lat DECIMAL(12, 8),
                showroom_lng DECIMAL(12, 8),
                showroom_lat DECIMAL(12, 8),
                service_center_lng DECIMAL(12, 8),
                service_center_lat DECIMAL(12, 8),
                parts_lng DECIMAL(12, 8),
                parts_lat DECIMAL(12, 8),
                service_center SMALLINT DEFAULT 1,
                periodic_service SMALLINT DEFAULT 1,
                spare_parts SMALLINT DEFAULT 1,
                repair SMALLINT DEFAULT 1,
                showroom SMALLINT DEFAULT 1,
                body_shop SMALLINT DEFAULT 1,
                recall SMALLINT DEFAULT 1,
                brance_email VARCHAR(255),
                is_active SMALLINT DEFAULT 1,
                is_closed SMALLINT DEFAULT 0,
                has_external_appointment SMALLINT DEFAULT 0,
                created_at TIMESTAMP,
                updated_at TIMESTAMP,
                "order" INTEGER,
                deleted_at TIMESTAMP,
                service_center_open_hour TIME,
                service_center_close_hour TIME,
                showroom_open_hour TIME,
                showroom_close_hour TIME,
                body_shop_open_hour TIME,
                body_shop_close_hour TIME,
                recall_open_hour TIME,
                recall_close_hour TIME,
                spare_parts_open_hour TIME,
                spare_parts_close_hour TIME,
                closed_at TIMESTAMP,
                address TEXT,
                location_choose_map SMALLINT DEFAULT 0,
                location_choose_map_showroom SMALLINT DEFAULT 0,
                location_choose_map_service SMALLINT DEFAULT 0,
                location_choose_part_location SMALLINT DEFAULT 0,
                location_choose_bodyshop_location SMALLINT DEFAULT 0,
                showroom_url TEXT,
                service_center_url TEXT,
                body_shop_url TEXT,
                parts_shop_url TEXT,
                bodyshop_lng DECIMAL(12, 8),
                bodyshop_lat DECIMAL(12, 8)
            );
        `);

        // 6. admin_faqs
        await client.query(`
            CREATE TABLE IF NOT EXISTS admin_faqs (
                id BIGSERIAL PRIMARY KEY,
                question JSONB NOT NULL,
                answer JSONB NOT NULL,
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                for_tickets BOOLEAN,
                "order" INTEGER,
                deleted_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW(),
                category_id INTEGER
            );
        `);

        // 7. admin_services
        await client.query(`
            CREATE TABLE IF NOT EXISTS admin_services (
                id BIGSERIAL PRIMARY KEY,
                name JSONB,
                short_name JSONB,
                service_code VARCHAR(255),
                price INTEGER,
                description TEXT,
                type VARCHAR(255),
                "order" INTEGER,
                milage INTEGER,
                vin_ref VARCHAR(255),
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW(),
                deleted_at TIMESTAMP
            );
        `);

        // 8. admin_ticket_reasons
        await client.query(`
            CREATE TABLE IF NOT EXISTS admin_ticket_reasons (
                id BIGSERIAL PRIMARY KEY,
                reason JSONB,
                reason_code VARCHAR(255),
                reason_category VARCHAR(255),
                reason_type VARCHAR(255),
                reason_note JSONB,
                is_active SMALLINT DEFAULT 1,
                deleted_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            );
        `);

        // 9. admin_vehicle_types
        await client.query(`
            CREATE TABLE IF NOT EXISTS admin_vehicle_types (
                id BIGSERIAL PRIMARY KEY,
                name JSONB NOT NULL,
                specification_value VARCHAR(255),
                carline VARCHAR(255),
                is_active BOOLEAN DEFAULT TRUE,
                "order" INTEGER,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW(),
                deleted_at TIMESTAMP
            );
        `);

        // 10. admin_vehicle_approvals
        await client.query(`
            CREATE TABLE IF NOT EXISTS admin_vehicle_approvals (
                id BIGSERIAL PRIMARY KEY,
                vin TEXT,
                licence_plate_number VARCHAR(255),
                current_milage VARCHAR(255),
                vehicle_model_id INT,
                vehicle_model_year INT,
                message TEXT,
                status VARCHAR(255) DEFAULT 'pending',
                created_at TIMESTAMP,
                updated_at TIMESTAMP,
                app_user_id INT,
                reason VARCHAR(255),
                type VARCHAR(255),
                explaination TEXT
            );
        `);

        // 11. admin_feeds
        await client.query(`
            CREATE TABLE IF NOT EXISTS admin_feeds (
                id BIGSERIAL PRIMARY KEY,
                title JSONB,
                description JSONB,
                category_id INT,
                is_active BOOLEAN DEFAULT TRUE,
                "order" INT,
                published_at TIMESTAMP,
                deleted_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            );
        `);

        // 12. admin_promotions
        await client.query(`
            CREATE TABLE IF NOT EXISTS admin_promotions (
                id BIGSERIAL PRIMARY KEY,
                title JSONB NOT NULL,
                description JSONB NOT NULL,
                is_active BOOLEAN DEFAULT TRUE,
                "order" INT,
                expire_on TIMESTAMP,
                link TEXT,
                deleted_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW(),
                is_promoted INT DEFAULT 0
            );
        `);

        // 13. admin_notifications
        await client.query(`
            CREATE TABLE IF NOT EXISTS admin_notifications (
                id BIGSERIAL PRIMARY KEY,
                notification_title JSONB,
                notification_text JSONB,
                notification_image TEXT,
                additional_properties JSONB,
                status VARCHAR(255) DEFAULT 'completed',
                is_scheduled BOOLEAN,
                scheduled_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                created_at TIMESTAMP,
                updated_at TIMESTAMP,
                deleted_at TIMESTAMP,
                model_type VARCHAR(255),
                model_id VARCHAR(255),
                app_user_id INT,
                is_attached BOOLEAN,
                unread BOOLEAN DEFAULT TRUE
            );
        `);

        // 14. activity_log
        await client.query(`
            CREATE TABLE IF NOT EXISTS activity_log (
                id BIGSERIAL PRIMARY KEY,
                log_name VARCHAR(255) NOT NULL,
                description TEXT,
                subject_type VARCHAR(255),
                subject_id BIGINT,
                causer_type VARCHAR(255),
                causer_id BIGINT,
                properties JSONB,
                created_at TIMESTAMP NULL,
                updated_at TIMESTAMP NULL
            );
        `);

        await client.query('COMMIT');
        res.status(200).json({ message: 'All tables created successfully in PostgreSQL!' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Schema creation error:', error);
        res.status(500).json({ message: 'Schema creation failed.', error });
    } finally {
        client.release();
    }
};