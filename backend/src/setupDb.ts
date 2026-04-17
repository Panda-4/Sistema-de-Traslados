import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

async function createDatabase() {
  try {
    console.log('Conectando a MySQL...');
    // Conexión sin base de datos seleccionada
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true
    });

    console.log('Conexión exitosa. Leyendo schema.sql...');
    const schemaPath = path.resolve(__dirname, '../../database/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf-8');

    console.log('Ejecutando script SQL...');
    await connection.query(schemaSql);
    
    // Seleccionar db
    await connection.query('USE csace_traslados');

    // Verificar si existe el admin, si no agregarlo
    const [rows]: any = await connection.query('SELECT * FROM usuarios WHERE correo = ?', ['admin@csace.gob.mx']);
    
    if (rows.length === 0) {
      console.log('Creando usuario administrador base...');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      
      await connection.query(
        'INSERT INTO usuarios (nombre, apellidos, correo, password_hash, rol) VALUES (?, ?, ?, ?, ?)',
        ['Admin', 'CSACE', 'admin@csace.gob.mx', hashedPassword, 'Super Admin']
      );
      console.log('Administrador base creado: admin@csace.gob.mx / admin123');
    }

    console.log('¡Base de datos estructurada satisfactoriamente!');
    await connection.end();
  } catch (error) {
    console.error('Error al crear la base de datos:', error);
  }
}

createDatabase();
