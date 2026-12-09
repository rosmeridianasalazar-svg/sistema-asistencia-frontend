import api from '@/services/api'
import endpoints from '@/services/endpoints'

const sustentacionesService = {
    async listarFaltas(usuarioId = null) {
        const params = usuarioId ? { usuario_id: usuarioId } : {}
        const { data } = await api.get(endpoints.sustentaciones.faltas, { params })
        return data
    },

    async listar() {
        const { data } = await api.get(endpoints.sustentaciones.listar)
        return data
    },

    async registrar(datos) {
        const { data } = await api.post(endpoints.sustentaciones.registrar, datos)
        return data
    },

    async verificar(id, estado) {
        const { data } = await api.patch(
            endpoints.sustentaciones.verificar(id),
            { estado_sustentacion: estado },
        )
        return data
    },

    async editar(id, datos) {
        const { data } = await api.patch(
            endpoints.sustentaciones.detalle(id),
            datos,
        )
        return data
    },

    async eliminar(id) {
        const { data } = await api.delete(
            endpoints.sustentaciones.detalle(id),
        )
        return data
    },
}

export default sustentacionesService