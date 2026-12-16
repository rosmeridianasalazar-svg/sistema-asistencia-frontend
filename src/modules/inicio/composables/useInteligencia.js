
import { ref, computed } from 'vue'

import {
    obtenerMiAnalisis,
    obtenerAnalisisTrabajadores,
    obtenerAnalisisTrabajador
} from '../services/inteligenciaService'

export function useInteligencia(rol) {
    const esAdministrador = computed(
        () => rol === 'Administrador'
    )

    const cargando = ref(false)
    const error = ref('')
    const trabajadores = ref([])
    const analisis = ref(null)
    const trabajadorSeleccionado = ref(null)

    const estadisticas = computed(
        () => analisis.value?.estadisticas || {}
    )

    const tieneDatos = computed(
        () => Number(estadisticas.value.jornadas_evaluadas || 0) > 0
    )

    const clasificacion = computed(
        () => analisis.value?.clasificacion || 'DATOS_INSUFICIENTES'
    )

    const resumenGeneral = computed(() => {
        const total = trabajadores.value.length

        const clasificados = trabajadores.value.filter(
            trabajador => trabajador.clasificado
        )

        const contar = (nombre) =>
            clasificados.filter(
                trabajador => trabajador.clasificacion === nombre
            ).length

        return {
            total,
            evaluados: clasificados.length,
            insuficientes: total - clasificados.length,
            puntual: contar('Puntual'),
            tardanzaOcasional: contar('Tardanza ocasional'),
            tardanzaFrecuente: contar('Tardanza frecuente'),
            ausenciasFrecuentes: contar('Ausencias frecuentes')
        }
    })

    const normalizarTrabajadores = (respuesta) => {
        if (Array.isArray(respuesta)) {
            return respuesta
        }

        return respuesta?.resultados || []
    }

    const cargarDatos = async () => {
        cargando.value = true
        error.value = ''

        try {
            if (esAdministrador.value) {
                const respuesta = await obtenerAnalisisTrabajadores()

                trabajadores.value = normalizarTrabajadores(respuesta)
                analisis.value = null
                trabajadorSeleccionado.value = null
            } else {
                analisis.value = await obtenerMiAnalisis()
            }
        } catch (e) {
            error.value =
                e.response?.data?.detail ||
                'No se pudo cargar la información de asistencia.'
        } finally {
            cargando.value = false
        }
    }

    const seleccionarTrabajador = async (idUsuario) => {
        if (!idUsuario) {
            analisis.value = null
            trabajadorSeleccionado.value = null
            return
        }

        cargando.value = true
        error.value = ''

        try {
            trabajadorSeleccionado.value = idUsuario

            analisis.value = await obtenerAnalisisTrabajador(idUsuario)
        } catch (e) {
            analisis.value = null

            error.value =
                e.response?.data?.detail ||
                'No se pudo obtener el análisis del trabajador.'
        } finally {
            cargando.value = false
        }
    }

    return {
        esAdministrador,
        cargando,
        error,
        trabajadores,
        analisis,
        estadisticas,
        tieneDatos,
        clasificacion,
        trabajadorSeleccionado,
        resumenGeneral,
        cargarDatos,
        seleccionarTrabajador
    }
}
