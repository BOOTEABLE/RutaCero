const mongoose = require('mongoose');

// ==========================================
// 1. MODELO DE USUARIO (Perfil + Login)
// ==========================================
const UsuarioSchema = new mongoose.Schema({
    email: { 
        type: String, 
        required: true,
        unique: true 
    },
    password: { 
        type: String, 
        required: false 
    },
    nombre: { type: String, required: true }, 
    nivel: { type: String, default: "Aventurero Nivel 1" },
    fotos: { type: Number, default: 0 },
    amigos: { type: Number, default: 0 }
});

// ==========================================
// 2. MODELO DE RUTA
// ==========================================
const RutaSchema = new mongoose.Schema({
    titulo: { type: String, required: true }, 
    precio: { type: Number, required: true },
    tiempo: { type: String, required: true },
    calificacion: { type: Number, default: 5 },
    descripcion: { type: String }
});

// ==========================================
// 3. MODELO DE LUGARES (Nuevo)
// ==========================================
// Agrega { collection: 'lugares' } al final del esquema
const LugarSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    descripcion: { type: String },
    ubicacion: { type: String },
    imagen: { type: String }
}, { collection: 'lugares' }); // <--- ESTO FUERZA EL NOMBRE EN ESPAÑOL

const Usuario = mongoose.model('Usuario', UsuarioSchema);
const Ruta = mongoose.model('Ruta', RutaSchema);
const Lugar = mongoose.model('Lugar', LugarSchema); // Creamos el modelo de Lugar

// Exportamos los tres modelos
module.exports = { Usuario, Ruta, Lugar };