import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

// Verificar conexión
pool.on('connect', () => {
    console.log(' PostgreSQL conectado - 27 tablas disponibles');
});

pool.on('error', (err) => {
    console.error(' Error inesperado en PostgreSQL:', err);
});

// Query con parámetros (SQL injection protegido)
export const query = async (text, params = []) => {
    const start = Date.now();
    try {
        const res = await pool.query(text, params);
        const duration = Date.now() - start;
        
        if (duration > 100) {
            console.warn(`Query lento (${duration}ms): ${text.substring(0, 100)}`);
        }
        
        return res;
    } catch (error) {
        console.error(' Error en query:', error.message);
        throw error;
    }
};

// Transacción
export const transaction = async (callback) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const result = await callback(client);
        await client.query('COMMIT');
        return result;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

export default pool;