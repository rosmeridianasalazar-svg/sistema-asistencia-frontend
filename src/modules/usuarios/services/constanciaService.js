import api from '@/services/api'
import endpoints from '@/services/endpoints'

export default {
    async listarPracticantes() {
        const { data } = await api.get(endpoints.constancias.practicantes)
        return data
    },

    async obtenerDatos(idUsuario) {
        const { data } = await api.get(
            endpoints.constancias.datosPracticante(idUsuario)
        )
        return data
    },

    async generar(datos) {
        const { data } = await api.post(
            endpoints.constancias.generar,
            datos,
            { responseType: 'blob' }
        )
        return data
    },
}