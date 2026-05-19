import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'Acceso denegado' });
    }
    
    try {
        const decoded = jwt.verify(token, config.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(403).json({ error: 'Token inválido' });
    }
};

export const verifyAdmin = (req, res, next) => {
    if (req.user.rol !== 'admin') {
        return res.status(403).json({ error: 'Requiere permisos de administrador' });
    }
    next();
};

export const verifyWritePermission = (req, res, next) => {
    if (req.user.tipo === 'guest') {
        return res.status(403).json({ error: 'Modo solo lectura. Inicia sesión' });
    }
    next();
};