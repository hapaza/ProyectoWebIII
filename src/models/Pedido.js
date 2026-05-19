import { query } from '../config/database.js';

export const Pedido = {
    async create(data) {
        const { DescripcionRequerimiento, CodCuenta } = data;
        const result = await query(
            `INSERT INTO SolicitudPedido (DescripcionRequerimiento, CodCuenta)
             VALUES ($1, $2) RETURNING *`,
            [DescripcionRequerimiento, CodCuenta]
        );
        return result.rows[0];
    },

    async findByUser(codCuenta) {
        const result = await query(
            `SELECT * FROM SolicitudPedido WHERE CodCuenta = $1 ORDER BY FechaSolicitud DESC`,
            [codCuenta]
        );
        return result.rows;
    },

    async findAll() {
        const result = await query(
            `SELECT sp.*, c.Nombre, c.Apellido, c.CorreoElectronico
             FROM SolicitudPedido sp
             JOIN Cuenta c ON sp.CodCuenta = c.CodCuenta
             ORDER BY sp.FechaSolicitud DESC`
        );
        return result.rows;
    },

    async updateEstado(codigoPedido, estado, precioCotizado = null, fechaLlegada = null) {
        let sql = `UPDATE SolicitudPedido SET Estado = $1`;
        const params = [estado];
        
        if (precioCotizado !== null) {
            sql += `, PrecioCotizado = $${params.length + 1}`;
            params.push(precioCotizado);
        }
        if (fechaLlegada !== null) {
            sql += `, FechaLlegadaEstimada = $${params.length + 1}`;
            params.push(fechaLlegada);
        }
        
        sql += ` WHERE CodigoPedido = $${params.length + 1} RETURNING *`;
        params.push(codigoPedido);
        
        const result = await query(sql, params);
        return result.rows[0];
    }
};