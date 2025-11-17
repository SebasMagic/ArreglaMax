import { useState, useEffect } from 'react'

const API_URL = '/api'

function App() {
  const [activeTab, setActiveTab] = useState('nuevo')
  const [servicios, setServicios] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const [formData, setFormData] = useState({
    cliente_nombre: '',
    cliente_email: '',
    cliente_telefono: '',
    tipo_servicio: '',
    descripcion: '',
    direccion: '',
    prioridad: 'media',
    notas: ''
  })

  useEffect(() => {
    fetchServicios()
    fetchStats()
  }, [])

  const fetchServicios = async () => {
    try {
      const response = await fetch(`${API_URL}/servicios`)
      const data = await response.json()
      setServicios(data)
    } catch (error) {
      console.error('Error al cargar servicios:', error)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_URL}/estadisticas`)
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Error al cargar estadísticas:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      const response = await fetch(`${API_URL}/servicios`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setMessage({ type: 'success', text: '¡Servicio registrado exitosamente!' })
        setFormData({
          cliente_nombre: '',
          cliente_email: '',
          cliente_telefono: '',
          tipo_servicio: '',
          descripcion: '',
          direccion: '',
          prioridad: 'media',
          notas: ''
        })
        fetchServicios()
        fetchStats()
      } else {
        setMessage({ type: 'error', text: 'Error al registrar el servicio' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error de conexión con el servidor' })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="container">
      <h1>🔧 ArreglaMax</h1>
      <p className="subtitle">Sistema de Gestión de Servicios de Reparación</p>

      {stats && (
        <div className="stats">
          <div className="stat-card">
            <div className="stat-number">{stats.total_servicios}</div>
            <div className="stat-label">Total Servicios</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.servicios_pendientes}</div>
            <div className="stat-label">Pendientes</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.servicios_asignados}</div>
            <div className="stat-label">Asignados</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.servicios_completados}</div>
            <div className="stat-label">Completados</div>
          </div>
        </div>
      )}

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'nuevo' ? 'active' : ''}`}
          onClick={() => setActiveTab('nuevo')}
        >
          Nuevo Servicio
        </button>
        <button
          className={`tab ${activeTab === 'lista' ? 'active' : ''}`}
          onClick={() => setActiveTab('lista')}
        >
          Lista de Servicios
        </button>
      </div>

      {activeTab === 'nuevo' && (
        <form onSubmit={handleSubmit}>
          {message && (
            <div className={message.type === 'success' ? 'success-message' : 'error-message'}>
              {message.text}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="cliente_nombre">Nombre del Cliente *</label>
            <input
              type="text"
              id="cliente_nombre"
              name="cliente_nombre"
              value={formData.cliente_nombre}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="cliente_telefono">Teléfono *</label>
            <input
              type="tel"
              id="cliente_telefono"
              name="cliente_telefono"
              value={formData.cliente_telefono}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="cliente_email">Email</label>
            <input
              type="email"
              id="cliente_email"
              name="cliente_email"
              value={formData.cliente_email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="tipo_servicio">Tipo de Servicio *</label>
            <select
              id="tipo_servicio"
              name="tipo_servicio"
              value={formData.tipo_servicio}
              onChange={handleChange}
              required
            >
              <option value="">Seleccione un servicio</option>
              <option value="plomeria">Plomería</option>
              <option value="electricidad">Electricidad</option>
              <option value="carpinteria">Carpintería</option>
              <option value="pintura">Pintura</option>
              <option value="refrigeracion">Refrigeración</option>
              <option value="jardineria">Jardinería</option>
              <option value="limpieza">Limpieza</option>
              <option value="otros">Otros</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="descripcion">Descripción del Problema *</label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="direccion">Dirección *</label>
            <input
              type="text"
              id="direccion"
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="prioridad">Prioridad</label>
            <select
              id="prioridad"
              name="prioridad"
              value={formData.prioridad}
              onChange={handleChange}
            >
              <option value="baja">Baja</option>
              <option value="media">Media</option>
              <option value="alta">Alta</option>
              <option value="urgente">Urgente</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="notas">Notas Adicionales</label>
            <textarea
              id="notas"
              name="notas"
              value={formData.notas}
              onChange={handleChange}
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Registrando...' : 'Registrar Servicio'}
          </button>
        </form>
      )}

      {activeTab === 'lista' && (
        <div className="services-list">
          {servicios.length === 0 ? (
            <p className="loading">No hay servicios registrados</p>
          ) : (
            servicios.map(servicio => (
              <div key={servicio.id} className="service-card">
                <div className="service-header">
                  <div className="service-title">
                    {servicio.tipo_servicio.toUpperCase()} - {servicio.cliente_nombre}
                  </div>
                  <div className={`status-badge status-${servicio.estado}`}>
                    {servicio.estado}
                  </div>
                </div>
                <div className="service-info">
                  <div className="info-item">
                    <span className="info-label">Teléfono:</span>
                    <span>{servicio.cliente_telefono}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Dirección:</span>
                    <span>{servicio.direccion}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Prioridad:</span>
                    <span>{servicio.prioridad}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Fecha:</span>
                    <span>{new Date(servicio.fecha_solicitud).toLocaleDateString()}</span>
                  </div>
                </div>
                <div style={{ marginTop: '1rem', color: '#666' }}>
                  <strong>Descripción:</strong> {servicio.descripcion}
                </div>
                {servicio.notas && (
                  <div style={{ marginTop: '0.5rem', color: '#666', fontStyle: 'italic' }}>
                    <strong>Notas:</strong> {servicio.notas}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default App
