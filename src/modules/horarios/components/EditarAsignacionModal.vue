<script setup>
import { ref, watch } from 'vue'
import horarioService from '../services/horarioService'

const props = defineProps({
  modelValue: Boolean,
  bloque: { type: Object, default: null },
  diaInicial: { type: Number, default: null },
  turnos: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:modelValue', 'guardado'])

const DIAS = [
  { id: 1, label: 'Lun' },
  { id: 2, label: 'Mar' },
  { id: 3, label: 'Mié' },
  { id: 4, label: 'Jue' },
  { id: 5, label: 'Vie' },
  { id: 6, label: 'Sáb' },
  { id: 7, label: 'Dom' },
]

const alcance = ref('dia')
const horarioId = ref(null)
const dias = ref([])
const fechaInicio = ref('')
const fechaFin = ref('')
const guardando = ref(false)
const error = ref('')

watch(
  () => props.modelValue,
  (abierto) => {
    if (!abierto || !props.bloque) return
    error.value = ''
    alcance.value = props.diaInicial !== null ? 'dia' : 'semana'
    horarioId.value = props.bloque.horario_id_horario
    dias.value = [...(props.bloque.dias || [])]
    fechaInicio.value = props.bloque.fecha_inicio || ''
    fechaFin.value = props.bloque.fecha_fin || ''
  },
)

function cerrar() {
  emit('update:modelValue', false)
}

async function guardar() {
  error.value = ''
  const esSoloDia = alcance.value === 'dia' && props.diaInicial !== null

  if (!horarioId.value) {
    error.value = 'Selecciona un turno.'
    return
  }
  if (!esSoloDia && dias.value.length === 0) {
    error.value = 'Selecciona al menos un día.'
    return
  }

  guardando.value = true
  try {
    const payload = esSoloDia
      ? {
          dia: props.diaInicial,
          horario_id_horario: horarioId.value,
          fecha_inicio: fechaInicio.value,
          fecha_fin: fechaFin.value || null,
        }
      : {
          horario_id_horario: horarioId.value,
          dias: dias.value,
          fecha_inicio: fechaInicio.value,
          fecha_fin: fechaFin.value || null,
        }

    await horarioService.editarAsignacion(props.bloque.id_asignacion, payload)
    emit('guardado', esSoloDia ? 'Turno del día actualizado.' : 'Asignación actualizada correctamente.')
    cerrar()
  } catch (err) {
    error.value = err.response?.data?.detail || 'No se pudo actualizar la asignación.'
  } finally {
    guardando.value = false
  }
}
</script>

<template>
  <v-dialog :model-value="modelValue" @update:model-value="cerrar" max-width="480" persistent>
    <v-card rounded="lg" class="pa-5">
      <div class="d-flex justify-space-between align-center mb-3">
        <div class="d-flex align-center ga-2">
          <v-icon icon="mdi-calendar-edit" color="#F2690D" />
          <span class="text-h6 font-weight-bold text-grey-darken-4">Editar horario</span>
        </div>
        <v-btn icon="mdi-close" variant="text" density="compact" @click="cerrar" />
      </div>

      <p class="text-body-2 text-grey-darken-2 mb-3">
        Colaborador: <strong>{{ bloque?.usuario_nombre }}</strong>
      </p>

      <v-btn-toggle
        v-if="diaInicial !== null"
        v-model="alcance"
        mandatory
        color="#F2690D"
        variant="outlined"
        density="compact"
        rounded="lg"
        class="mb-3"
      >
        <v-btn value="dia" class="text-none font-weight-medium">Solo este día</v-btn>
        <v-btn value="semana" class="text-none font-weight-medium">Toda la asignación</v-btn>
      </v-btn-toggle>

      <v-select
        v-model="horarioId"
        label="Turno / Bloque horario"
        :items="turnos.filter((t) => t.estado_horario)"
        :item-title="(t) => `${t.nombre} (${t.hora_entrada?.slice(0, 5)} - ${t.hora_salida?.slice(0, 5)})`"
        item-value="id_horario"
        variant="outlined"
        density="compact"
        color="orange-darken-2"
        class="mb-3"
      />

      <template v-if="alcance === 'semana' || diaInicial === null">
        <div class="text-caption text-grey-darken-2 mb-1">Días asignados:</div>
        <v-chip-group v-model="dias" multiple column selected-class="bg-orange-darken-2 text-white" class="mb-3">
          <v-chip v-for="d in DIAS" :key="d.id" :value="d.id" filter variant="outlined" size="small">
            {{ d.label }}
          </v-chip>
        </v-chip-group>
      </template>

      <v-row density="compact">
        <v-col cols="12" sm="6">
          <v-text-field v-model="fechaInicio" label="Vigente desde" type="date" variant="outlined" density="compact" color="orange-darken-2" hide-details />
        </v-col>
        <v-col cols="12" sm="6">
          <v-text-field v-model="fechaFin" label="Hasta (opcional)" type="date" variant="outlined" density="compact" color="orange-darken-2" hide-details />
        </v-col>
      </v-row>

      <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mt-3 text-caption">
        {{ error }}
      </v-alert>

      <div class="d-flex justify-end ga-2 mt-4 pt-2 border-t">
        <v-btn variant="text" color="grey-darken-1" class="text-none" @click="cerrar">Cancelar</v-btn>
        <v-btn color="#F2690D" variant="flat" class="text-white font-weight-bold text-none" :loading="guardando" @click="guardar">
          Guardar cambios
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>