import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Inicializar base de datos
const db = new Database(join(__dirname, 'arreglamax.db'));

// Crear tablas
db.exec(`
  CREATE TABLE IF NOT EXISTS servicios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_nombre TEXT NOT NULL,
    cliente_email TEXT,
    cliente_telefono TEXT NOT NULL,
    tipo_servicio TEXT NOT NULL,
    descripcion TEXT NOT NULL,
    direccion TEXT NOT NULL,
    fecha_solicitud DATETIME DEFAULT CURRENT_TIMESTAMP,
    estado TEXT DEFAULT 'pendiente',
    prioridad TEXT DEFAULT 'media',
    notas TEXT
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS tecnicos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    especialidad TEXT NOT NULL,
    telefono TEXT NOT NULL,
    email TEXT,
    disponible INTEGER DEFAULT 1
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS asignaciones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    servicio_id INTEGER NOT NULL,
    tecnico_id INTEGER NOT NULL,
    fecha_asignacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_completado DATETIME,
    FOREIGN KEY (servicio_id) REFERENCES servicios(id),
    FOREIGN KEY (tecnico_id) REFERENCES tecnicos(id)
  )
`);

// Rutas API

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'ArreglaMax API funcionando' });
});

// Servicios

// Obtener todos los servicios
app.get('/api/servicios', (req, res) => {
  try {
    const servicios = db.prepare('SELECT * FROM servicios ORDER BY fecha_solicitud DESC').all();
    res.json(servicios);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Obtener un servicio por ID
app.get('/api/servicios/:id', (req, res) => {
  try {
    const servicio = db.prepare('SELECT * FROM servicios WHERE id = ?').get(req.params.id);
    if (servicio) {
      res.json(servicio);
    } else {
      res.status(404).json({ error: 'Servicio no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Crear nuevo servicio
app.post('/api/servicios', (req, res) => {
  try {
    const {
      cliente_nombre,
      cliente_email,
      cliente_telefono,
      tipo_servicio,
      descripcion,
      direccion,
      prioridad,
      notas
    } = req.body;

    // Validación básica
    if (!cliente_nombre || !cliente_telefono || !tipo_servicio || !descripcion || !direccion) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }

    const stmt = db.prepare(`
      INSERT INTO servicios (
        cliente_nombre, cliente_email, cliente_telefono,
        tipo_servicio, descripcion, direccion, prioridad, notas
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      cliente_nombre,
      cliente_email || null,
      cliente_telefono,
      tipo_servicio,
      descripcion,
      direccion,
      prioridad || 'media',
      notas || null
    );

    const nuevoServicio = db.prepare('SELECT * FROM servicios WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(nuevoServicio);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Actualizar estado de servicio
app.patch('/api/servicios/:id', (req, res) => {
  try {
    const { estado, notas } = req.body;
    const updates = [];
    const values = [];

    if (estado) {
      updates.push('estado = ?');
      values.push(estado);
    }
    if (notas !== undefined) {
      updates.push('notas = ?');
      values.push(notas);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No hay campos para actualizar' });
    }

    values.push(req.params.id);
    const stmt = db.prepare(`UPDATE servicios SET ${updates.join(', ')} WHERE id = ?`);
    const result = stmt.run(...values);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Servicio no encontrado' });
    }

    const servicioActualizado = db.prepare('SELECT * FROM servicios WHERE id = ?').get(req.params.id);
    res.json(servicioActualizado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Técnicos

// Obtener todos los técnicos
app.get('/api/tecnicos', (req, res) => {
  try {
    const tecnicos = db.prepare('SELECT * FROM tecnicos').all();
    res.json(tecnicos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Crear técnico
app.post('/api/tecnicos', (req, res) => {
  try {
    const { nombre, especialidad, telefono, email } = req.body;

    if (!nombre || !especialidad || !telefono) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }

    const stmt = db.prepare(`
      INSERT INTO tecnicos (nombre, especialidad, telefono, email)
      VALUES (?, ?, ?, ?)
    `);

    const result = stmt.run(nombre, especialidad, telefono, email || null);
    const nuevoTecnico = db.prepare('SELECT * FROM tecnicos WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(nuevoTecnico);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Asignaciones

// Asignar técnico a servicio
app.post('/api/asignaciones', (req, res) => {
  try {
    const { servicio_id, tecnico_id } = req.body;

    if (!servicio_id || !tecnico_id) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }

    const stmt = db.prepare(`
      INSERT INTO asignaciones (servicio_id, tecnico_id)
      VALUES (?, ?)
    `);

    const result = stmt.run(servicio_id, tecnico_id);

    // Actualizar estado del servicio
    db.prepare('UPDATE servicios SET estado = ? WHERE id = ?').run('asignado', servicio_id);

    const asignacion = db.prepare('SELECT * FROM asignaciones WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(asignacion);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Estadísticas
app.get('/api/estadisticas', (req, res) => {
  try {
    const stats = {
      total_servicios: db.prepare('SELECT COUNT(*) as count FROM servicios').get().count,
      servicios_pendientes: db.prepare("SELECT COUNT(*) as count FROM servicios WHERE estado = 'pendiente'").get().count,
      servicios_asignados: db.prepare("SELECT COUNT(*) as count FROM servicios WHERE estado = 'asignado'").get().count,
      servicios_completados: db.prepare("SELECT COUNT(*) as count FROM servicios WHERE estado = 'completado'").get().count,
      total_tecnicos: db.prepare('SELECT COUNT(*) as count FROM tecnicos').get().count,
    };
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Iniciar servidor
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 ArreglaMax API corriendo en http://localhost:${PORT}`);
  console.log(`📊 Base de datos inicializada`);
});
