import { reactive } from 'vue'

function fechaActual() {
    const fecha = new Date()
    const anio = fecha.getFullYear()
    const mes = String(fecha.getMonth() + 1).padStart(2, '0')
    const dia = String(fecha.getDate()).padStart(2, '0')

    return `${anio}-${mes}-${dia}`
}

export function useSustentacionForm() {
    const formulario = reactive({
        asistencia_id: null,
        fecha_sustentacion: fechaActual(),
        titulo: '',
        descripcion: '',
    })

    function limpiar() {
        formulario.asistencia_id = null
        formulario.fecha_sustentacion = fechaActual()
        formulario.titulo = ''
        formulario.descripcion = ''
    }

    function obtenerDatos() {
        return {
            asistencia_id: formulario.asistencia_id,
            fecha_sustentacion: formulario.fecha_sustentacion,
            titulo: formulario.titulo.trim(),
            descripcion: formulario.descripcion.trim(),
        }
    }

    return {
        formulario,
        limpiar,
        obtenerDatos,
    }
}