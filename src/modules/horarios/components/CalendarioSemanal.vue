<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/modules/autenticacion/store/authStore'
import TarjetaTurnoBloque from './TarjetaTurnoBloque.vue'

const props = defineProps({
  asignaciones: { type: Array, default: () => [] },
  esAdmin: { type: Boolean, default: false },
})

defineEmits(['eliminar-asignacion', 'editar-asignacion'])

const authStore = useAuthStore()
const modoFiltro = ref('todos')
const vistaDetallada = ref(false)
const busqueda = ref('')

const DIAS_SEMANA = [
  { id: 1, nombre: 'Lunes', corto: 'Lun' },
  { id: 2, nombre: 'Martes', corto: 'Mar' },
  { id: 3, nombre: 'Miércoles', corto: 'Mié' },
  { id: 4, nombre: 'Jueves', corto: 'Jue' },
  { id: 5, nombre: 'Viernes', corto: 'Vie' },
  { id: 6, nombre: 'Sábado', corto: 'Sáb' },
  { id: 7, nombre: 'Domingo', corto: 'Dom' },
]

const LEYENDA = [
  { color: '#2e7d32', texto: 'Jornada completa', bold: false },
  { color: '#ffb300', texto: 'Solo mañana', bold: false },
  { color: '#1976d2', texto: 'Solo tarde', bold: false },
  { color: '#F2690D', texto: 'Mi turno', bold: true },
]

const diaHoy = computed(() => {
  const d = new Date().getDay()
  return d === 0 ? 7 : d
})

const miIdUsuario = computed(() => Number(authStore.usuario?.id_usuario))

function formatearHora(horaStr) {
  if (!horaStr) return ''
  const [h, m] = horaStr.split(':')
  const hora = Number(h)
  const sufijo = hora >= 12 ? 'PM' : 'AM'
  const hora12 = hora % 12 || 12
  return `${String(hora12).padStart(2, '0')}:${m} ${sufijo}`
}

function esTurnoManana(horaEntrada) {
  if (!horaEntrada) return true
  return Number(horaEntrada.split(':')[0]) < 12
}

function esJornadaCompleta(entrada, salida) {
  if (!entrada || !salida) return false
  const [h1, m1] = entrada.split(':').map(Number)
  const [h2, m2] = salida.split(':').map(Number)
  return (h2 * 60 + m2) - (h1 * 60 + m1) >= 420
}

const asignacionesFiltradas = computed(() => {
  const q = (busqueda.value || '').trim().toLowerCase()
  return props.asignaciones.filter((a) => {
    if (modoFiltro.value === 'mio' && Number(a.usuarios_id_usuario) !== miIdUsuario.value) return false
    if (q) {
      return (
        a.usuario_nombre?.toLowerCase().includes(q) ||
        a.horario_detalle?.nombre?.toLowerCase().includes(q)
      )
    }
    return true
  })
})

const resumen = computed(() => {
  const colaboradores = new Set(asignacionesFiltradas.value.map((a) => a.usuarios_id_usuario))
  let manana = 0
  let tarde = 0
  for (const a of asignacionesFiltradas.value) {
    if (esTurnoManana(a.horario_detalle?.hora_entrada)) manana++
    else tarde++
  }
  return {
    colaboradores: colaboradores.size,
    asignaciones: asignacionesFiltradas.value.length,
    manana,
    tarde,
  }
})

function bloquesPorDia(diaId) {
  return asignacionesFiltradas.value
    .filter((a) => Array.isArray(a.dias) && a.dias.includes(diaId))
    .map((a) => ({
      ...a,
      esMio: Number(a.usuarios_id_usuario) === miIdUsuario.value,
      esManana: esTurnoManana(a.horario_detalle?.hora_entrada),
      esCompleto: esJornadaCompleta(a.horario_detalle?.hora_entrada, a.horario_detalle?.hora_salida),
      rangoHora: `${formatearHora(a.horario_detalle?.hora_entrada)} - ${formatearHora(a.horario_detalle?.hora_salida)}`,
    }))
    .sort((a, b) => (a.horario_detalle?.hora_entrada || '').localeCompare(b.horario_detalle?.hora_entrada || ''))
}

function bloquesManana(diaId) {
  return bloquesPorDia(diaId).filter((b) => b.esManana)
}

function bloquesTarde(diaId) {
  return bloquesPorDia(diaId).filter((b) => !b.esManana)
}

const diasVisibles = computed(() => {
  const hayDomingo = asignacionesFiltradas.value.some((a) => a.dias?.includes(7))
  return hayDomingo ? DIAS_SEMANA : DIAS_SEMANA.filter((d) => d.id <= 6)
})
</script>

<template>
  <div>
    <!-- Resumen rápido (solo administrador) -->
    <v-row v-if="esAdmin" density="compact" class="mb-3">
      <v-col cols="6" sm="3">
        <v-card rounded="lg" elevation="0" border class="bg-white pa-3">
          <div class="text-caption text-grey-darken-1">Colaboradores</div>
          <div class="text-h6 font-weight-bold text-grey-darken-4">{{ resumen.colaboradores }}</div>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card rounded="lg" elevation="0" border class="bg-white pa-3">
          <div class="text-caption text-grey-darken-1">Asignaciones activas</div>
          <div class="text-h6 font-weight-bold text-grey-darken-4">{{ resumen.asignaciones }}</div>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card rounded="lg" elevation="0" border class="bg-white pa-3">
          <div class="text-caption text-amber-darken-4">Bloques mañana</div>
          <div class="text-h6 font-weight-bold text-amber-darken-4">{{ resumen.manana }}</div>
        </v-card>
      </v-col>
      <v-col cols="6" sm="3">
        <v-card rounded="lg" elevation="0" border class="bg-white pa-3">
          <div class="text-caption text-blue-darken-2">Bloques tarde</div>
          <div class="text-h6 font-weight-bold text-blue-darken-2">{{ resumen.tarde }}</div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Filtros + Modo Compacto/Detallado + Leyenda -->
    <v-card rounded="lg" elevation="0" border class="bg-white pa-3 pa-sm-4 mb-5">
      <div class="d-flex flex-wrap align-center justify-space-between ga-3">
        <div class="d-flex flex-wrap align-center ga-2">
          <v-btn-toggle v-model="modoFiltro" mandatory color="#F2690D" variant="outlined" density="compact" rounded="lg">
            <v-btn value="todos" class="text-none font-weight-medium px-3">
              <v-icon start icon="mdi-account-group-outline" size="18" />
              Todos
            </v-btn>
            <v-btn value="mio" class="text-none font-weight-medium px-3">
              <v-icon start icon="mdi-account-clock-outline" size="18" />
              Mi horario
            </v-btn>
          </v-btn-toggle>

          <v-btn
            :variant="vistaDetallada ? 'flat' : 'tonal'"
            :color="vistaDetallada ? '#F2690D' : 'grey-darken-2'"
            size="small"
            rounded="lg"
            :prepend-icon="vistaDetallada ? 'mdi-view-compact-outline' : 'mdi-card-text-outline'"
            class="text-none font-weight-medium"
            @click="vistaDetallada = !vistaDetallada"
          >
            {{ vistaDetallada ? 'Vista compacta' : 'Ver detallado' }}
          </v-btn>
        </div>

        <div v-if="modoFiltro === 'todos'" style="min-width: 220px; flex: 1; max-width: 320px">
          <v-text-field
            v-model="busqueda"
            placeholder="Filtrar por colaborador o turno..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            color="orange-darken-2"
            hide-details
            clearable
            @click:clear="busqueda = ''"
          />
        </div>
      </div>

      <div class="d-flex flex-wrap align-center ga-4 mt-3 pt-2 border-t text-caption text-grey-darken-1">
        <div v-for="item in LEYENDA" :key="item.texto" class="d-flex align-center ga-1">
          <span class="leyenda-dot" :style="{ backgroundColor: item.color }"></span>
          <span :class="{ 'font-weight-medium text-grey-darken-3': item.bold }">{{ item.texto }}</span>
        </div>
      </div>
    </v-card>

    <!-- Calendario Semanal -->
    <v-row density="compact">
      <v-col
        v-for="dia in diasVisibles"
        :key="dia.id"
        cols="12"
        sm="6"
        md="4"
        :lg="diasVisibles.length === 6 ? 2 : true"
      >
        <v-card
          rounded="lg"
          elevation="0"
          border
          class="h-100 bg-white d-flex flex-column"
          :class="{ 'columna-hoy': dia.id === diaHoy }"
        >
          <div
            class="px-3 py-2 d-flex align-center justify-space-between border-b"
            :style="{ backgroundColor: dia.id === diaHoy ? '#FFF3E0' : '#FAFAFA' }"
          >
            <span
              class="text-caption font-weight-bold text-uppercase"
              :style="{ color: dia.id === diaHoy ? '#F2690D' : '#424242', letterSpacing: '0.6px' }"
            >
              {{ dia.nombre }}
            </span>

            <v-chip v-if="dia.id === diaHoy" size="x-small" color="#F2690D" variant="flat" class="text-white font-weight-bold">
              Hoy
            </v-chip>
            <span v-else class="text-caption text-grey">{{ bloquesPorDia(dia.id).length }}</span>
          </div>

          <div class="pa-2 flex-grow-1 d-flex flex-column ga-3">
            <!-- Mañana -->
            <div>
              <div class="d-flex align-center justify-space-between px-1 mb-1">
                <div class="d-flex align-center ga-1">
                  <v-icon icon="mdi-weather-sunny" size="13" color="amber-darken-3" />
                  <span class="font-weight-bold text-uppercase text-amber-darken-4" style="font-size: 10px; letter-spacing: 0.5px">
                    Mañana
                  </span>
                </div>
                <span class="text-grey" style="font-size: 10px">{{ bloquesManana(dia.id).length }}</span>
              </div>

              <div v-if="bloquesManana(dia.id).length === 0" class="turno-vacio text-center py-2 rounded-md">
                Sin turno mañana
              </div>

              <div v-else class="d-flex flex-column ga-1">
                <TarjetaTurnoBloque
                  v-for="bloque in bloquesManana(dia.id)"
                  :key="`${dia.id}-m-${bloque.id_asignacion}`"
                  :bloque="bloque"
                  :es-admin="esAdmin"
                  :compacto="!vistaDetallada"
                  variante="manana"
                  @editar="$emit('editar-asignacion', { bloque, dia: dia.id })"
                  @eliminar="$emit('eliminar-asignacion', { bloque, dia: dia.id })"
                />
              </div>
            </div>

            <v-divider />

            <!-- Tarde -->
            <div>
              <div class="d-flex align-center justify-space-between px-1 mb-1">
                <div class="d-flex align-center ga-1">
                  <v-icon icon="mdi-weather-sunset" size="13" color="blue-darken-2" />
                  <span class="font-weight-bold text-uppercase text-blue-darken-2" style="font-size: 10px; letter-spacing: 0.5px">
                    Tarde
                  </span>
                </div>
                <span class="text-grey" style="font-size: 10px">{{ bloquesTarde(dia.id).length }}</span>
              </div>

              <div v-if="bloquesTarde(dia.id).length === 0" class="turno-vacio text-center py-2 rounded-md">
                Sin turno tarde
              </div>

              <div v-else class="d-flex flex-column ga-1">
                <TarjetaTurnoBloque
                  v-for="bloque in bloquesTarde(dia.id)"
                  :key="`${dia.id}-t-${bloque.id_asignacion}`"
                  :bloque="bloque"
                  :es-admin="esAdmin"
                  :compacto="!vistaDetallada"
                  variante="tarde"
                  @editar="$emit('editar-asignacion', { bloque, dia: dia.id })"
                  @eliminar="$emit('eliminar-asignacion', { bloque, dia: dia.id })"
                />
              </div>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<style scoped>
.leyenda-dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  display: inline-block;
}
.columna-hoy {
  border-color: #ffcc99 !important;
}
.turno-vacio {
  font-size: 11px;
  color: #bdbdbd;
  border: 1px dashed #e0e0e0;
  background-color: #fcfcfc;
}
</style>