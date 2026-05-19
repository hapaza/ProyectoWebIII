import { query } from '../config/database.js';

export const Producto = {
    async findAll(filtros = {}) {
        let sql = `
            SELECT p.*, e.Precio, e.CantidadDisponible, e.Color, e.Peso, e.Dimension, e.Origen,
                   STRING_AGG(DISTINCT cat.nombre_categoria, ', ') as categorias
            FROM Producto p
            JOIN Especificacion e ON p.IdProducto = e.IdProducto
            LEFT JOIN producto_categoria pc ON p.IdProducto = pc.IdProducto
            LEFT JOIN Categoria cat ON pc.id_categoria = cat.id_categoria
            WHERE e.CantidadDisponible > 0
        `;
        const params = [];
        let conditions = [];

        if (filtros.categoria && filtros.categoria !== 'all') {
            conditions.push(`cat.nombre_categoria = $${params.length + 1}`);
            params.push(filtros.categoria);
        }

        if (filtros.search) {
            conditions.push(`(p.Nombre ILIKE $${params.length + 1} OR p.marca ILIKE $${params.length + 1})`);
            params.push(`%${filtros.search}%`);
        }

        if (filtros.minPrice) {
            conditions.push(`e.Precio >= $${params.length + 1}`);
            params.push(parseFloat(filtros.minPrice));
        }

        if (filtros.maxPrice) {
            conditions.push(`e.Precio <= $${params.length + 1}`);
            params.push(parseFloat(filtros.maxPrice));
        }

        if (conditions.length > 0) {
            sql += ' AND ' + conditions.join(' AND ');
        }

        sql += ' GROUP BY p.IdProducto, e.CodEspecificacion ORDER BY p.Popularidad DESC';
        
        if (filtros.limit) {
            sql += ` LIMIT $${params.length + 1}`;
            params.push(parseInt(filtros.limit));
        }

        const result = await query(sql, params);
        return result.rows;
    },

    async findById(id) {
        const result = await query(
            `SELECT p.*, e.* 
             FROM Producto p 
             JOIN Especificacion e ON p.IdProducto = e.IdProducto 
             WHERE p.IdProducto = $1`,
            [id]
        );
        return result.rows[0];
    },

    async findPopular(limit = 10) {
        const result = await query(
            `SELECT p.*, e.Precio, e.CantidadDisponible 
             FROM Producto p 
             JOIN Especificacion e ON p.IdProducto = e.IdProducto 
             WHERE e.CantidadDisponible > 0
             ORDER BY p.Popularidad DESC LIMIT $1`,
            [limit]
        );
        return result.rows;
    },

    async findNovelties(limit = 8) {
        const result = await query(
            `SELECT p.*, e.Precio 
             FROM Producto p 
             JOIN Especificacion e ON p.IdProducto = e.IdProducto 
             ORDER BY p.fecha_creacion DESC LIMIT $1`,
            [limit]
        );
        return result.rows;
    },

    async updateStock(id, cantidad) {
        const result = await query(
            `UPDATE Producto SET stock_total = $1 WHERE IdProducto = $2 RETURNING *`,
            [cantidad, id]
        );
        return result.rows[0];
    },

    async getEstadisticas(id) {
        const result = await query(
            `SELECT 
                COALESCE(COUNT(DISTINCT comp.CodCuenta), 0) as total_compradores,
                COALESCE(COUNT(comp.IdProducto), 0) as total_vendidos,
                COALESCE(AVG(cal.Calificacion), 0) as promedio_calificacion,
                COALESCE(COUNT(cal.Calificacion), 0) as total_calificaciones
             FROM Producto p
             LEFT JOIN comprar comp ON p.IdProducto = comp.IdProducto
             LEFT JOIN calificacion cal ON p.IdProducto = cal.IdProducto
             WHERE p.IdProducto = $1
             GROUP BY p.IdProducto`,
            [id]
        );
        return result.rows[0] || { total_compradores: 0, total_vendidos: 0, promedio_calificacion: 0, total_calificaciones: 0 };
    },

    async getHistorialPrecios(id) {
        const result = await query(
            `SELECT Precio, FechaRegistro 
             FROM HistorialPrecioProducto 
             WHERE IdProducto = $1 
             ORDER BY FechaRegistro DESC`,
            [id]
        );
        return result.rows;
    },

    async getCalificaciones(id) {
        const result = await query(
            `SELECT cal.Calificacion, m.Descripcion as comentario, m.fecha_creacion, 
                    cu.Nombre, cu.Apellido
             FROM calificacion cal
             JOIN mensaje m ON cal.CodMensaje = m.CodMensaje
             JOIN Cuenta cu ON m.CodCuenta = cu.CodCuenta
             WHERE cal.IdProducto = $1
             ORDER BY m.fecha_creacion DESC`,
            [id]
        );
        return result.rows;
    },

    async addCalificacion(productoId, cuentaId, calificacion, comentario) {
        return await transaction(async (client) => {
            // Crear mensaje
            const mensajeResult = await client.query(
                `INSERT INTO mensaje (Tipo, Descripcion, CodCuenta) 
                 VALUES ('calificacion', $1, $2) RETURNING CodMensaje`,
                [comentario || 'Sin comentario', cuentaId]
            );
            
            // Crear calificación
            await client.query(
                `INSERT INTO calificacion (Calificacion, CodMensaje, IdProducto) 
                 VALUES ($1, $2, $3)`,
                [calificacion, mensajeResult.rows[0].codmensaje, productoId]
            );
            
            return true;
        });
    }
};