import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { pool } from './db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'csace-secret-key-1234';

// Middleware Autenticación JWT
export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ message: 'No autorizado. Se requiere token.' });
    return;
  }
  try {
    const decodificado = jwt.verify(token, JWT_SECRET);
    (req as any).user = decodificado;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token de sesión inválido' });
  }
};

const PORT = process.env.PORT || 3000;

// ========================
// MÓDULO AUTENTICACIÓN
// ========================

app.post('/api/auth/login', async (req, res) => {
  const { correo, password } = req.body;
  try {
    const [rows]: any = await pool.query('SELECT * FROM usuarios WHERE correo = ?', [correo]);
    if (rows.length === 0) {
      res.status(401).json({ message: 'Correo o contraseña incorrectos' });
      return;
    }
    
    const user = rows[0];
    if (!user.activo) {
      res.status(403).json({ message: 'Cuenta desactivada' });
      return;
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      res.status(401).json({ message: 'Correo o contraseña incorrectos' });
      return;
    }

    // Generar Token Sesion (8 horas)
    const token = jwt.sign(
      { id: user.id, nombre: user.nombre, apellidos: user.apellidos, rol: user.rol, correo: user.correo },
      JWT_SECRET,
      { expiresIn: '8h' }
    );
    
    res.json({
      token,
      user: { id: user.id, nombre: user.nombre, apellidos: user.apellidos, rol: user.rol, correo: user.correo }
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Error en servidor', details: err.message });
  }
});

// ========================
// MÓDULO GESTIÓN USUARIOS
// ========================

app.get('/api/usuarios', requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, nombre, apellidos, correo, rol, activo, creado_en FROM usuarios ORDER BY creado_en DESC');
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/usuarios', requireAuth, async (req, res) => {
  const { nombre, apellidos, correo, password, rol } = req.body;
  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    await pool.query(
      'INSERT INTO usuarios (nombre, apellidos, correo, password_hash, rol) VALUES (?, ?, ?, ?, ?)',
      [nombre, apellidos, correo, hashedPassword, rol]
    );
    res.status(201).json({ message: 'Usuario creado exitosamente' });
  } catch (err: any) {
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ error: 'El correo ya está registrado' });
      return;
    }
    res.status(500).json({ error: err.message });
  }
});

// ========================
// MÓDULO TRASLADOS
// ========================
// Registrar traslado (Protegido)
app.post('/api/traslados', requireAuth, async (req, res) => {
  try {
    const { 
      servidor_nombre, servidor_apellidos, 
      origen_estado, origen_municipio, origen_hospital, origen_pacientes, origen_organo,
      destino_estado, destino_municipio, destino_hospital
    } = req.body;

    const query = `
      INSERT INTO traslados 
      (servidor_nombre, servidor_apellidos, origen_estado, origen_municipio, origen_hospital, origen_pacientes, origen_organo, destino_estado, destino_municipio, destino_hospital) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await pool.query(query, [
      servidor_nombre, servidor_apellidos, 
      origen_estado, origen_municipio, origen_hospital, origen_pacientes, origen_organo,
      destino_estado, destino_municipio, destino_hospital
    ]);

    res.status(201).json({ message: 'Traslado registrado', id: (result as any).insertId });
  } catch (err: any) {
    console.error("Error inserting:", err);
    res.status(500).json({ error: err.message });
  }
});

// Listar traslados
app.get('/api/traslados', requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM traslados ORDER BY creado_en DESC');
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Estadísticas para Dashboard
app.get('/api/dashboard', requireAuth, async (req, res) => {
  try {
    const [totalRes] = await pool.query('SELECT COUNT(*) as total FROM traslados');
    const [organsRes] = await pool.query('SELECT origen_organo, COUNT(*) as count FROM traslados GROUP BY origen_organo');
    const [hospitalRes] = await pool.query('SELECT origen_hospital, COUNT(*) as count FROM traslados GROUP BY origen_hospital ORDER BY count DESC LIMIT 5');

    res.json({
      total_traslados: (totalRes as any)[0].total,
      por_organo: organsRes,
      top_origen_hospitales: hospitalRes
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor Backend corriendo en puerto ${PORT}`);
});
