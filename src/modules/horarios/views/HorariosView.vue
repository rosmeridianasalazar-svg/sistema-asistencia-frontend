<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/modules/autenticacion/store/authStore'
import api from '@/services/api'
import endpoints from '@/services/endpoints'
import horarioService from '../services/horarioService'
import { descargarCSV, descargarPDF } from '@/utils/exportarArchivos'
import CalendarioSemanal from '../components/CalendarioSemanal.vue'
import AsignarHorarioModal from '../components/AsignarHorarioModal.vue'
import EditarAsignacionModal from '../components/EditarAsignacionModal.vue'
import EliminarAsignacionModal from '../components/EliminarAsignacionModal.vue'
import CatalogoTurnosTab from '../components/CatalogoTurnosTab.vue'

const authStore = useAuthStore()

const tabActiva = ref('calendario')
const cargando = ref(false)
const asignaciones = ref([])
const turnos = ref([])
const usuarios = ref([])
const modalAsignar = ref(false)

const modalEditar = ref(false)
const bloqueEditar = ref(null)
const diaEditar = ref(null)

const modalEliminar = ref(false)
const bloqueEliminar = ref(null)
const diaEliminar = ref(null)

const snackbar = ref({ visible: false, texto: '', color: 'success' })

function mostrarMensaje({ texto, color = 'success' }) {
  snackbar.value = { visible: true, texto, color }
}

const esAdmin = computed(() => {
  const user = authStore.usuario
  const rol = user?.id_rol?.nombre || user?.rol || user?.nombre_rol || ''
  return rol.trim().toLowerCase() === 'administrador'
})

function formatearHora(horaStr) {
  if (!horaStr) return ''
  const [h, m] = horaStr.split(':')
  const hora = Number(h)
  const sufijo = hora >= 12 ? 'PM' : 'AM'
  const hora12 = hora % 12 || 12
  return `${String(hora12).padStart(2, '0')}:${m} ${sufijo}`
}

function exportarHorarios(formato) {
  if (asignaciones.value.length === 0) {
    mostrarMensaje({ texto: 'No hay horarios asignados para exportar.', color: 'warning' })
    return
  }

  const fechaHoy = new Date().toISOString().slice(0, 10)
  const mapaUsuarios = new Map()
  for (const a of asignaciones.value) {
    const id = a.usuarios_id_usuario
    if (!mapaUsuarios.has(id)) {
      mapaUsuarios.set(id, {
        colaborador: a.usuario_nombre,
        rol: a.usuario_rol,
        1: 'Libre', 2: 'Libre', 3: 'Libre', 4: 'Libre', 5: 'Libre', 6: 'Libre',
      })
    }
    const fila = mapaUsuarios.get(id)
    const rango = `${formatearHora(a.horario_detalle?.hora_entrada)} - ${formatearHora(a.horario_detalle?.hora_salida)}`
    for (const dia of a.dias || []) {
      if (dia >= 1 && dia <= 6) fila[dia] = rango
    }
  }

  const filas = Array.from(mapaUsuarios.values())
  const columnas = [
    { titulo: 'Colaborador', campo: 'colaborador' },
    { titulo: 'Rol', campo: 'rol' },
    { titulo: 'Lunes', campo: 1 },
    { titulo: 'Martes', campo: 2 },
    { titulo: 'Miércoles', campo: 3 },
    { titulo: 'Jueves', campo: 4 },
    { titulo: 'Viernes', campo: 5 },
    { titulo: 'Sábado', campo: 6 },
  ]

  if (formato === 'csv') {
    descargarCSV(`horarios_semanales_nexos_${fechaHoy}`, columnas, filas)
    mostrarMensaje({ texto: 'Archivo CSV de horarios descargado.', color: 'success' })
  } else {
    descargarPDF({
      nombreArchivo: `horarios_semanales_nexos_${fechaHoy}`,
      titulo: 'Cronograma Semanal de Turnos del Equipo',
      subtitulo: 'Distribución semanal por colaborador (Lunes a Sábado)',
      columnas,
      filas,
      orientacion: 'landscape',
    })
    mostrarMensaje({ texto: 'Reporte PDF de horarios generado.', color: 'success' })
  }
}

async function cargarTodo({ silencioso = false } = {}) {
  if (!silencioso && asignaciones.value.length === 0) {
    cargando.value = true
  }
  try {
    const promesas = [horarioService.listarAsignaciones()]
    if (esAdmin.value) {
      promesas.push(horarioService.listarTurnos())
      if (usuarios.value.length === 0) {
        promesas.push(api.get(endpoints.usuarios.listar))
      }
    }
    const resultados = await Promise.all(promesas)
    asignaciones.value = resultados[0].data || []

    if (esAdmin.value) {
      turnos.value = resultados[1].data || []
      if (resultados[2]) {
        usuarios.value = (resultados[2].data || [])
          .filter((u) => u.estado !== false)
          .map((u) => ({
            ...u,
            nombre_completo: [u.nombre, u.apellido_paterno, u.apellido_materno].filter(Boolean).join(' '),
          }))
      }
    }
  } catch {
    mostrarMensaje({ texto: 'No se pudieron actualizar los horarios.', color: 'warning' })
  } finally {
    cargando.value = false
  }
}

function abrirEditar(payload) {
  bloqueEditar.value = payload?.bloque || payload
  diaEditar.value = payload?.dia ?? null
  modalEditar.value = true
}

function abrirEliminar(payload) {
  bloqueEliminar.value = payload?.bloque || payload
  diaEliminar.value = payload?.dia ?? null
  modalEliminar.value = true
}

async function refrescarConMensaje(texto, color = 'success') {
  mostrarMensaje({ texto, color })
  await cargarTodo({ silencioso: true })
}

onMounted(() => cargarTodo())
</script>

<template>
  <div>
    <div class="d-flex flex-wrap justify-space-between align-center ga-3 mb-5">
      <div>
        <h1 class="text-h5 font-weight-bold text-grey-darken-4">Horarios del equipo</h1>
        <p class="text-body-2 text-grey-darken-1 mb-0">Consulta los turnos asignados por día de la semana</p>
      </div>

      <div v-if="esAdmin" class="d-flex align-center ga-2">
        <v-menu location="bottom end">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              variant="outlined"
              color="grey-darken-3"
              prepend-icon="mdi-download-outline"
              append-icon="mdi-chevron-down"
              rounded="lg"
              height="40"
              class="bg-white font-weight-bold text-none"
            >
              Exportar
            </v-btn>
          </template>
          <v-list density="compact" rounded="lg" elevation="3">
            <v-list-item prepend-icon="mdi-file-pdf-box" title="Descargar PDF (Imprimir)" base-color="red-darken-2" @click="exportarHorarios('pdf')" />
            <v-list-item prepend-icon="mdi-file-delimited-outline" title="Descargar CSV (Excel)" base-color="green-darken-3" @click="exportarHorarios('csv')" />
          </v-list>
        </v-menu>

        <v-btn
          color="#F2690D"
          variant="flat"
          prepend-icon="mdi-calendar-plus"
          rounded="lg"
          height="40"
          class="text-white font-weight-bold text-none"
          @click="modalAsignar = true"
        >
          Asignar horario
        </v-btn>
      </div>
    </div>

    <v-tabs v-if="esAdmin" v-model="tabActiva" color="#F2690D" class="mb-5 border-b">
      <v-tab value="calendario" class="text-none font-weight-bold">
        <v-icon start icon="mdi-calendar-week" size="18" />
        Calendario Semanal
      </v-tab>
      <v-tab value="turnos" class="text-none font-weight-bold">
        <v-icon start icon="mdi-clock-edit-outline" size="18" />
        Catálogo de Turnos
      </v-tab>
    </v-tabs>

    <div v-if="cargando" class="d-flex justify-center py-10">
      <v-progress-circular indeterminate color="#F2690D" />
    </div>

    <template v-else>
      <CalendarioSemanal
        v-if="tabActiva === 'calendario' || !esAdmin"
        :asignaciones="asignaciones"
        :es-admin="esAdmin"
        @editar-asignacion="abrirEditar"
        @eliminar-asignacion="abrirEliminar"
      />
      <CatalogoTurnosTab
        v-if="esAdmin && tabActiva === 'turnos'"
        :turnos="turnos"
        @actualizado="cargarTodo({ silencioso: true })"
        @notificar="mostrarMensaje"
      />
    </template>

    <template v-if="esAdmin">
      <AsignarHorarioModal
        v-model="modalAsignar"
        :usuarios="usuarios"
        :turnos="turnos"
        :asignaciones="asignaciones"
        @guardado="refrescarConMensaje('Horario asignado correctamente.')"
      />
      <EditarAsignacionModal
        v-model="modalEditar"
        :bloque="bloqueEditar"
        :dia-inicial="diaEditar"
        :turnos="turnos"
        @guardado="(msg) => refrescarConMensaje(msg)"
      />
      <EliminarAsignacionModal
        v-model="modalEliminar"
        :bloque="bloqueEliminar"
        :dia="diaEliminar"
        @eliminado="(msg) => refrescarConMensaje(msg)"
        @error="(msg) => mostrarMensaje({ texto: msg, color: 'error' })"
      />
    </template>

    <v-snackbar v-model="snackbar.visible" :color="snackbar.color" location="bottom right" timeout="3500" rounded="lg">
      {{ snackbar.texto }}
      <template #actions>
        <v-btn icon="mdi-close" variant="text" size="small" color="white" @click="snackbar.visible = false" />
      </template>
    </v-snackbar>
  </div>
</template>