import { Producto } from '../models/Producto.js';
import { query } from '../config/database.js';

export const getProducts = async (req, res) => {
    try {
        const { categoria, search, minPrice, maxPrice, limit } = req.query;
        const products = await Producto.findAll({ categoria, search, minPrice, maxPrice, limit });
        res.json({ success: true, products, total: products.length });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

export const getProductById = async (req, res) => {
    try {
        const product = await Producto.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }
        
        const estadisticas = await Producto.getEstadisticas(req.params.id);
        const historialPrecios = await Producto.getHistorialPrecios(req.params.id);
        const calificaciones = await Producto.getCalificaciones(req.params.id);
        
        res.json({ 
            success: true, 
            product, 
            estadisticas,
            historialPrecios,
            calificaciones
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

export const getPopularProducts = async (req, res) => {
    try {
        const limit = req.query.limit || 10;
        const products = await Producto.findPopular(limit);
        res.json({ success: true, products });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

export const getNovelties = async (req, res) => {
    try {
        const limit = req.query.limit || 8;
        const products = await Producto.findNovelties(limit);
        res.json({ success: true, products });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

export const getCategories = async (req, res) => {
    try {
        const result = await query('SELECT * FROM Categoria ORDER BY nombre_categoria');
        res.json({ success: true, categories: result.rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

export const rateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { calificacion, comentario } = req.body;
        const { CodCuenta } = req.user;
        
        if (calificacion < 1 || calificacion > 5) {
            return res.status(400).json({ error: 'La calificación debe ser entre 1 y 5' });
        }
        
        // Verificar si el usuario compró el producto
        const comproCheck = await query(
            `SELECT * FROM comprar WHERE CodCuenta = $1 AND IdProducto = $2`,
            [CodCuenta, id]
        );
        
        if (comproCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Debes comprar el producto para calificarlo' });
        }
        
        // Verificar si ya calificó antes
        const existingRating = await query(
            `SELECT cal.Calificacion 
             FROM calificacion cal
             JOIN mensaje m ON cal.CodMensaje = m.CodMensaje
             WHERE m.CodCuenta = $1 AND cal.IdProducto = $2`,
            [CodCuenta, id]
        );
        
        if (existingRating.rows.length > 0) {
            return res.status(400).json({ error: 'Ya has calificado este producto' });
        }
        
        // Agregar calificación
        await Producto.addCalificacion(id, CodCuenta, calificacion, comentario);
        
        res.json({ success: true, message: 'Calificación registrada exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};