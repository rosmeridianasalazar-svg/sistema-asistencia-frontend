import { ref } from 'vue'

import sustentacionesService from '../services/sustentacionesService'
import { obtenerErrores } from '@/services/apiError'

export function useSustentaciones() {
    const faltas = ref([])
    const sustentaciones = ref([])

    const cargando = ref(false)
    const guardando = ref(false)
    const verificando = ref(false)

    const error = ref('')
    const mensaje = ref('')
    const filtroUsuarioId = ref(null)

    const actualizando = ref(false)
    const eliminando = ref(false)

    function limpiarMensajes() {
        error.value = ''
        mensaje.value = ''
    }

    async function cargarFaltas(usuarioId = null) {
        filtroUsuarioId.value = usuarioId

        try {
            faltas.value = await sustentacionesService.listarFaltas(usuarioId)
            return true
        } catch (err) {
            error.value = obtenerErrores(err).general
            return false
        }
    }

    async function cargarSustentaciones() {
        try {
            sustentaciones.value = await sustentacionesService.listar()
            return true
        } catch (err) {
            error.value = obtenerErrores(err).general
            return false
        }
    }

    async function cargarDatos(usuarioId = filtroUsuarioId.value) {
        cargando.value = true
        error.value = ''

        try {
            const resultados = await Promise.all([
                cargarFaltas(usuarioId),
                cargarSustentaciones(),
            ])

            return resultados.every(Boolean)
        } finally {
            cargando.value = false
        }
    }

    async function registrar(datos) {
        guardando.value = true
        limpiarMensajes()

        try {
            const respuesta = await sustentacionesService.registrar(datos)

            await cargarDatos()

            mensaje.value = 'La justificación se registró correctamente.'
            return respuesta
        } catch (err) {
            error.value = obtenerErrores(err).general
            return null
        } finally {
            guardando.value = false
        }
    }

    async function verificar(id, estado) {
        verificando.value = true
        limpiarMensajes()

        try {
            const respuesta = await sustentacionesService.verificar(id, estado)

            await cargarDatos()

            mensaje.value = estado === 'APROBADA'
                ? 'La justificación fue aprobada correctamente.'
                : 'La justificación fue rechazada correctamente.'

            return respuesta
        } catch (err) {
            error.value = obtenerErrores(err).general
            return null
        } finally {
            verificando.value = false
        }
    }

    async function editar(id, datos) {
        actualizando.value = true
        limpiarMensajes()

        try {
            const respuesta = await sustentacionesService.editar(id, datos)

            await cargarDatos()

            mensaje.value = 'La sustentación se actualizó correctamente.'
            return respuesta
        } catch (err) {
            error.value = obtenerErrores(err).general
            return null
        } finally {
            actualizando.value = false
        }
    }

    async function eliminar(id) {
        eliminando.value = true
        limpiarMensajes()

        try {
            await sustentacionesService.eliminar(id)

            await cargarDatos()

            mensaje.value = 'La sustentación se eliminó correctamente.'
            return true
        } catch (err) {
            error.value = obtenerErrores(err).general
            return false
        } finally {
            eliminando.value = false
        }
    }
    return {
        faltas,
        sustentaciones,
        cargando,
        guardando,
        verificando,
        error,
        mensaje,
        filtroUsuarioId,
        actualizando,
        eliminando,
        editar,
        eliminar,
        cargarFaltas,
        cargarSustentaciones,
        cargarDatos,
        registrar,
        verificar,
        limpiarMensajes,
    }
}