-- Base de datos del registro de incidentes (se ejecuta en bd-10 como administrador)
SET NAMES utf8mb4;  -- para que las tildes se guarden bien
CREATE DATABASE IF NOT EXISTS ti3062_10 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ti3062_10;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(40) NOT NULL UNIQUE,
  nombre VARCHAR(80) NOT NULL,
  clave_hash VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS activos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS incidentes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(120) NOT NULL,
  descripcion VARCHAR(2000) NOT NULL,
  severidad ENUM('Baja','Media','Alta','Crítica') NOT NULL,
  estado ENUM('Abierto','En análisis','Cerrado') NOT NULL DEFAULT 'Abierto',
  fecha_reporte DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  usuario_id INT NOT NULL,
  activo_id INT NOT NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (activo_id) REFERENCES activos(id)
);

INSERT IGNORE INTO activos (nombre) VALUES
  ('Servidor de correo'), ('Sitio web de la empresa'), ('Computador de oficina'),
  ('Red Wi-Fi'), ('Base de datos de clientes'), ('Cuenta de usuario');
