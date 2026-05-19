import { query } from '../config/database.js';
import bcrypt from 'bcrypt';

export const Cuenta = {
    async create(data) {
        const { Nombre, Apellido, FechaNacimiento, Origen, CorreoElectronico, Contraseña } = data;
        const hashedPassword = await bcrypt.hash(Contraseña, 10);
        
        const result = await query(
            `INSERT INTO Cuenta (Nombre, Apellido, FechaNacimiento, Origen, CorreoElectronico, Contraseña)
             VALUES ($1, $2, $3, $4, $5, $6) 
             RETURNING CodCuenta, Nombre, Apellido, CorreoElectronico, rol`,
            [Nombre, Apellido, FechaNacimiento, Origen, CorreoElectronico, hashedPassword]
        );
        return result.rows[0];
    },

    async findByEmail(email) {
        const result = await query('SELECT * FROM Cuenta WHERE CorreoElectronico = $1', [email]);
        return result.rows[0];
    },

    async findById(id) {
        const result = await query(
            `SELECT CodCuenta, Nombre, Apellido, CorreoElectronico, rol, esta_activo, intentos_fallidos, bloqueado_hasta 
             FROM Cuenta WHERE CodCuenta = $1`,
            [id]
        );
        return result.rows[0];
    },

    async updateIntentosFallidos(id, intentos) {
        const result = await query(
            'UPDATE Cuenta SET intentos_fallidos = $1 WHERE CodCuenta = $2 RETURNING *',
            [intentos, id]
        );
        return result.rows[0];
    },

    async updatePassword(id, newPassword) {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        const result = await query(
            'UPDATE Cuenta SET Contraseña = $1 WHERE CodCuenta = $2 RETURNING *',
            [hashedPassword, id]
        );
        return result.rows[0];
    },

    async bloquearCuenta(id, minutos = 15) {
        const bloqueadoHasta = new Date();
        bloqueadoHasta.setMinutes(bloqueadoHasta.getMinutes() + minutos);
        const result = await query(
            'UPDATE Cuenta SET bloqueado_hasta = $1 WHERE CodCuenta = $2 RETURNING *',
            [bloqueadoHasta, id]
        );
        return result.rows[0];
    },

    async getPerfilCompleto(id) {
        const result = await query(
            `SELECT c.*, 
                    cl.NroCliente, cl.FechaIngreso,
                    COUNT(DISTINCT comp.IdProducto) as total_compras,
                    COUNT(DISTINCT ped.CodigoPedido) as total_pedidos
             FROM Cuenta c
             LEFT JOIN Cliente cl ON c.CodCuenta = cl.CodCuenta
             LEFT JOIN comprar comp ON c.CodCuenta = comp.CodCuenta
             LEFT JOIN SolicitudPedido ped ON c.CodCuenta = ped.CodCuenta
             WHERE c.CodCuenta = $1
             GROUP BY c.CodCuenta, cl.NroCliente, cl.FechaIngreso`,
            [id]
        );
        return result.rows[0];
    }
};