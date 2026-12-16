import api from '@/services/api'
import endpoints from '@/services/endpoints'

export default {
  listarTurnos() {
    return api.get(endpoints.horarios.turnos)
  },
  crearTurno(datos) {
    return api.post(endpoints.horarios.turnos, datos)
  },
  actualizarTurno(id, datos) {
    return api.put(endpoints.horarios.turnoDetalle(id), datos)
  },
  eliminarTurno(id) {
    return api.delete(endpoints.horarios.turnoDetalle(id))
  },
  listarAsignaciones() {
    return api.get(endpoints.horarios.asignaciones)
  },
  crearAsignacion(datos) {
    return api.post(endpoints.horarios.asignaciones, datos)
  },
  editarAsignacion(id, datos) {
    return api.put(endpoints.horarios.asignacionEliminar(id), datos)
  },
  eliminarAsignacion(id, dia = null) {
    return api.delete(endpoints.horarios.asignacionEliminar(id), {
      params: dia ? { dia } : {},
    })
  },
}