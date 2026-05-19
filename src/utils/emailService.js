import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: config.EMAIL_USER, pass: config.EMAIL_PASS }
});

export const sendEmail = async (to, subject, html) => {
    try {
        await transporter.sendMail({ from: `"Ignister" <${config.EMAIL_USER}>`, to, subject, html });
        return true;
    } catch (error) {
        console.error('Error enviando email:', error);
        return false;
    }
};

export const sendWelcomeEmail = async (to, nombre) => {
    return sendEmail(to, 'Bienvenido a Ignister', `<h1>Bienvenido ${nombre} a Ignister</h1><p>Gracias por registrarte.</p>`);
};