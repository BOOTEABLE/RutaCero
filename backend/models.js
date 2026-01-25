const mongoose = require('mongoose');

// ==========================================
// 1. MODELO DE USUARIO (Perfil + Login)
// ==========================================
const UsuarioSchema = new mongoose.Schema({
    // DATOS DE LOGIN (Nuevos)
    email: { 
        type: String, 
        required: true,
        unique: true // Para que no haya dos usuarios con el mismo correo
    },
    password: { 
        type: String, 
        required: false 
    },
    // DATOS DE PERFIL (Los que ya tenías)
    nombre: { type: String, required: true }, 
    nivel: { type: String, default: "Aventurero Nivel 1" },
    fotos: { type: Number, default: 0 },
    amigos: { type: Number, default: 0 }
});

const RutaSchema = new mongoose.Schema({
    titulo: { type: String, required: true }, 
    precio: { type: Number, required: true },
    tiempo: { type: String, required: true },
    calificacion: { type: Number, default: 5 },
    descripcion: { type: String }
});

const Usuario = mongoose.model('Usuario', UsuarioSchema);
const Ruta = mongoose.model('Ruta', RutaSchema);

module.exports = { Usuario, Ruta };