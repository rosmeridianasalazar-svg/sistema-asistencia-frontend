
import api from '@/services/api'

// Obtener el análisis del usuario autenticado.
export const obtenerMiAnalisis = async () => {
    const { data } = await api.get('/inteligencia/mi-analisis/')
    return data
}

// Obtener el análisis de todos los trabajadores.
export const obtenerAnalisisTrabajadores = async () => {
    const { data } = await api.get('/inteligencia/trabajadores/')
    return data
}

// Obtener el análisis individual de un trabajador.
export const obtenerAnalisisTrabajador = async (idUsuario) => {
    const { data } = await api.get(
        `/inteligencia/trabajadores/${idUsuario}/`
    )

    return data
}
