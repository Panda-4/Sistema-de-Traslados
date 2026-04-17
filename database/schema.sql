CREATE DATABASE IF NOT EXISTS csace_traslados;
USE csace_traslados;

-- Tabla histórica: Traslados
CREATE TABLE IF NOT EXISTS traslados (
  id INT AUTO_INCREMENT PRIMARY KEY,
  servidor_nombre VARCHAR(100),
  servidor_apellidos VARCHAR(100),
  
  origen_estado VARCHAR(100),
  origen_municipio VARCHAR(100),
  origen_hospital VARCHAR(255),
  origen_pacientes INT,
  origen_organo VARCHAR(100),
  
  destino_estado VARCHAR(100),
  destino_municipio VARCHAR(100),
  destino_hospital VARCHAR(255),
  
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Nueva Tabla: Usuarios y Roles
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  correo VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol VARCHAR(50) DEFAULT 'Operador' COMMENT 'Super Admin, Administrador, Operador',
  activo BOOLEAN DEFAULT TRUE,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
