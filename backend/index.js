const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
// 1. IMPORTACIÓN ACTUALIZADA: Incluimos 'Lugar'
const { Usuario, Ruta, Lugar } = require('./models');

const app = express();

// Middlewares (Permiten recibir JSON y conexiones desde Angular)
app.use(express.json());
app.use(cors());

// ==========================================
// 1. CONEXIÓN A BASE DE DATOS (MongoDB)
// ==========================================
mongoose.connect('mongodb://127.0.0.1:27017/rutacero')
    .then(() => console.log('✅ Conectado exitosamente a MongoDB'))
    .catch(err => console.error('❌ Error al conectar a MongoDB:', err));

// ==========================================
// 2. ENDPOINTS PARA USUARIOS (Perfil)
// ==========================================

// A. CREAR Usuario (POST)
app.post('/api/usuarios', async (req, res) => {
    try {
        const nuevoUsuario = new Usuario(req.body);
        await nuevoUsuario.save();
        res.status(201).json(nuevoUsuario);
    } catch (error) {
        res.status(500).json({ error: "No se pudo crear el usuario" });
    }
});

// B. LEER Usuarios (GET)
app.get('/api/usuarios', async (req, res) => {
    try {
        const usuarios = await Usuario.find();
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener usuarios" });
    }
});

// C. ACTUALIZAR Usuario (PUT)
app.put('/api/usuarios/:id', async (req, res) => {
    try {
        const usuarioEditado = await Usuario.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );
        res.json(usuarioEditado);
    } catch (error) {
        res.status(500).json({ error: "Error al actualizar usuario" });
    }
});

// ==========================================
// 3. RUTA DE LOGIN (INGRESAR)
// ==========================================
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const usuarioEncontrado = await Usuario.findOne({ email: email, password: password });

        if (usuarioEncontrado) {
            res.status(200).json({ 
                mensaje: 'Login exitoso', 
                usuario: usuarioEncontrado 
            });
        } else {
            res.status(401).json({ mensaje: 'Usuario o contraseña incorrectos' });
        }
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al intentar ingresar', error });
    }
});

// ==========================================
// 4. ENDPOINTS PARA RUTAS (Itinerarios)
// ==========================================

// A. CREAR Ruta (POST)
app.post('/api/rutas', async (req, res) => {
    try {
        const nuevaRuta = new Ruta(req.body);
        await nuevaRuta.save();
        res.status(201).json(nuevaRuta);
    } catch (error) {
        res.status(500).json({ error: "No se pudo guardar la ruta" });
    }
});

// B. LEER Rutas (GET)
app.get('/api/rutas', async (req, res) => {
    try {
        const rutas = await Ruta.find();
        res.json(rutas);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener las rutas" });
    }
});

// C. ELIMINAR Ruta (DELETE)
app.delete('/api/rutas/:id', async (req, res) => {
    try {
        await Ruta.findByIdAndDelete(req.params.id);
        res.json({ mensaje: "Ruta eliminada correctamente" });
    } catch (error) {
        res.status(500).json({ error: "Error al eliminar la ruta" });
    }
});

// ==========================================
// 5. ENDPOINTS PARA LUGARES (Puntos de interés)
// ==========================================

// A. CREAR Lugar (POST)
app.post('/api/lugares', async (req, res) => {
    try {
        const nuevoLugar = new Lugar(req.body);
        await nuevoLugar.save();
        res.status(201).json(nuevoLugar);
    } catch (error) {
        res.status(500).json({ error: "No se pudo guardar el lugar" });
    }
});

// B. LEER Lugares (GET)
app.get('/api/lugares', async (req, res) => {
    try {
        const lugares = await Lugar.find();
        res.json(lugares);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener los lugares" });
    }
});
// C. LEER un solo Lugar (GET) -> Para ver el detalle de un punto específico
app.get('/api/lugares/:id', async (req, res) => {
    try {
        const lugar = await Lugar.findById(req.params.id);
        if (lugar) {
            res.json(lugar);
        } else {
            res.status(404).json({ mensaje: "Lugar no encontrado" });
        }
    } catch (error) {
        res.status(500).json({ error: "Error al obtener el detalle del lugar" });
    }
});

// ==========================================
// 6. ENCENDER EL SERVIDOR
// ==========================================
app.listen(3000, () => {
    console.log('🚀 Servidor Ruta Cero listo en http://localhost:3000');
});