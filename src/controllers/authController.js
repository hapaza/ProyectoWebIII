import { Producto } from '../models/Producto.js';

export const getProducts = async (req, res) => {
    try {
        const { categoria, search, limit } = req.query;
        const products = await Producto.findAll({ categoria, search, limit });
        res.json({ success: true, products });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getProductById = async (req, res) => {
    try {
        const product = await Producto.findById(req.params.id);
        if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
        
        const estadisticas = await Producto.getEstadisticas(req.params.id);
        const historialPrecios = await Producto.getHistorialPrecios(req.params.id);
        const calificaciones = await Producto.getCalificaciones(req.params.id);
        
        res.json({ success: true, product, estadisticas, historialPrecios, calificaciones });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getPopularProducts = async (req, res) => {
    try {
        const products = await Producto.findPopular(req.query.limit || 10);
        res.json({ success: true, products });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getNovelties = async (req, res) => {
    try {
        const products = await Producto.findNovelties(req.query.limit || 8);
        res.json({ success: true, products });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getCategories = async (req, res) => {
    try {
        const result = await query('SELECT * FROM Categoria');
        res.json({ success: true, categories: result.rows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const rateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { calificacion, comentario } = req.body;
        const { CodCuenta } = req.user;
        
        const comproCheck = await query(
            `SELECT * FROM comprar WHERE CodCuenta = $1 AND IdProducto = $2`,
            [CodCuenta, id]
        );
        
        if (comproCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Debes comprar el producto para calificarlo' });
        }
        
        const mensajeResult = await query(
            `INSERT INTO mensaje (Tipo, Descripcion, CodCuenta) VALUES ('calificacion', $1, $2) RETURNING CodMensaje`,
            [comentario || 'Sin comentario', CodCuenta]
        );
        
        await query(
            `INSERT INTO calificacion (Calificacion, CodMensaje, IdProducto) VALUES ($1, $2, $3)`,
            [calificacion, mensajeResult.rows[0].codmensaje, id]
        );
        
        res.json({ success: true, message: 'Calificación registrada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};