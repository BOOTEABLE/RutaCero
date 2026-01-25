const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
// Importamos los modelos que creaste en el paso anterior
const { Usuario, Ruta } = require('./models');

const app = express();

// Middlewares (Permiten recibir JSON y conexiones desde Angular)
app.use(express.json());
app.use(cors());

// ==========================================
// 1. CONEXIÓN A BASE DE DATOS (MongoDB)
// ==========================================
// Nota: Si usas MongoDB Atlas (nube), cambia esta URL por la tuya.
// Si instalaste MongoDB en tu PC, esta URL local funcionará directo.
mongoose.connect('mongodb://127.0.0.1:27017/rutacero')
    .then(() => console.log('✅ Conectado exitosamente a MongoDB'))
    .catch(err => console.error('❌ Error al conectar a MongoDB:', err));

// ==========================================
// 2. ENDPOINTS PARA USUARIOS (Perfil)
// ==========================================

// A. CREAR Usuario (POST) -> Para el registro
app.post('/api/usuarios', async (req, res) => {
    try {
        const nuevoUsuario = new Usuario(req.body);
        await nuevoUsuario.save();
        res.status(201).json(nuevoUsuario);
    } catch (error) {
        res.status(500).json({ error: "No se pudo crear el usuario" });
    }
});

// B. LEER Usuarios (GET) -> Para ver quién está registrado
app.get('/api/usuarios', async (req, res) => {
    try {
        const usuarios = await Usuario.find();
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener usuarios" });
    }
});

// C. ACTUALIZAR Usuario (PUT) -> Para subir de nivel o cambiar datos
app.put('/api/usuarios/:id', async (req, res) => {
    try {
        const usuarioEditado = await Usuario.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true } // Esto hace que nos devuelva el usuario ya editado
        );
        res.json(usuarioEditado);
    } catch (error) {
        res.status(500).json({ error: "Error al actualizar usuario" });
    }
});

// ==========================================
// 3.RUTA DE LOGIN (INGRESAR)
// ==========================================
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // 1. Buscamos si existe alguien con ese email Y esa contraseña
        const usuarioEncontrado = await Usuario.findOne({ email: email, password: password });

        if (usuarioEncontrado) {
            // SI EXISTE: Dejamos pasar y devolvemos sus datos
            res.status(200).json({ 
                mensaje: 'Login exitoso', 
                usuario: usuarioEncontrado 
            });
        } else {
            // NO EXISTE o la contraseña está mal
            res.status(401).json({ mensaje: 'Usuario o contraseña incorrectos' });
        }
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al intentar ingresar', error });
    }
});

// ==========================================
// 4. ENDPOINTS PARA RUTAS (Itinerarios)
// ==========================================

// A. CREAR Ruta (POST) -> Para añadir nuevos destinos
app.post('/api/rutas', async (req, res) => {
    try {
        const nuevaRuta = new Ruta(req.body);
        await nuevaRuta.save();
        res.status(201).json(nuevaRuta);
    } catch (error) {
        res.status(500).json({ error: "No se pudo guardar la ruta" });
    }
});

// B. LEER Rutas (GET) -> Para mostrarlas en la app
app.get('/api/rutas', async (req, res) => {
    try {
        const rutas = await Ruta.find();
        res.json(rutas);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener las rutas" });
    }
});

// C. ELIMINAR Ruta (DELETE) -> Por si una ruta ya no existe
app.delete('/api/rutas/:id', async (req, res) => {
    try {
        await Ruta.findByIdAndDelete(req.params.id);
        res.json({ mensaje: "Ruta eliminada correctamente" });
    } catch (error) {
        res.status(500).json({ error: "Error al eliminar la ruta" });
    }
});

// ==========================================
// 5. ENCENDER EL SERVIDOR
// ==========================================
app.listen(3000, () => {
    console.log('🚀 Servidor Ruta Cero listo en http://localhost:3000');
});