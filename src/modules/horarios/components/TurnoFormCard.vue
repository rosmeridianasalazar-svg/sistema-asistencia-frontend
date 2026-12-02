<script setup>
import { reactive, ref, watch } from 'vue'
import horarioService from '../services/horarioService'

const props = defineProps({
  turnoEditar: { type: Object, default: null },
})

const emit = defineEmits(['guardado', 'cancelar', 'notificar'])

const form = reactive({
  nombre: '',
  hora_entrada: '14:30',
  hora_salida: '18:30',
  tolerancia_min: 10,
})

const guardando = ref(false)
const error = ref('')

function limpiar() {
  Object.assign(form, {
    nombre: '',
    hora_entrada: '14:30',
    hora_salida: '18:30',
    tolerancia_min: 10,
  })
  error.value = ''
}

watch(
  () => props.turnoEditar,
  (turno) => {
    if (!turno) return limpiar()
    Object.assign(form, {
      nombre: turno.nombre || '',
      hora_entrada: (turno.hora_entrada || '14:30').slice(0, 5),
      hora_salida: (turno.hora_salida || '18:30').slice(0, 5),
      tolerancia_min: turno.tolerancia_min ?? 10,
    })
    error.value = ''
  },
  { immediate: true }
)

async function guardar() {
  error.value = ''
  if (!form.nombre.trim() || !form.hora_entrada || !form.hora_salida) {
    error.value = 'Completa el nombre, hora de entrada y hora de salida.'
    return
  }

  const payload = {
    nombre: form.nombre.trim(),
    hora_entrada: form.hora_entrada,
    hora_salida: form.hora_salida,
    tolerancia_min: Number(form.tolerancia_min) || 0,
    estado_horario: true,
  }

  guardando.value = true
  try {
    if (props.turnoEditar) {
      await horarioService.actualizarTurno(props.turnoEditar.id_horario, payload)
      emit('notificar', { texto: 'Turno actualizado correctamente.', color: 'success' })
    } else {
      await horarioService.crearTurno(payload)
      emit('notificar', { texto: 'Turno creado correctamente.', color: 'success' })
    }
    limpiar()
    emit('guardado')
  } catch (err) {
    error.value =
      err.response?.data?.nombre?.[0] ||
      err.response?.data?.detail ||
      'No se pudo guardar el turno.'
  } finally {
    guardando.value = false
  }
}
</script>

<template>
  <v-card
    rounded="lg"
    elevation="0"
    border
    class="pa-4 bg-white"
    :style="turnoEditar ? 'border-color: #F2690D !important' : ''"
  >
    <div class="d-flex justify-space-between align-center mb-3">
      <span class="text-subtitle-1 font-weight-bold text-grey-darken-4">
        {{ turnoEditar ? 'Editar bloque horario' : 'Nuevo bloque horario' }}
      </span>
      <v-chip v-if="turnoEditar" size="x-small" color="#F2690D" variant="tonal" class="font-weight-bold">
        Editando
      </v-chip>
    </div>

    <v-text-field
      v-model="form.nombre"
      label="Nombre del turno"
      placeholder="Ej. Tarde Regular 2:30 - 6:30"
      variant="outlined"
      density="compact"
      color="orange-darken-2"
      class="mb-3"
    />

    <v-row density="compact" class="mb-2">
      <v-col cols="6">
        <v-text-field
          v-model="form.hora_entrada"
          label="Entrada"
          type="time"
          variant="outlined"
          density="compact"
          color="orange-darken-2"
        />
      </v-col>
      <v-col cols="6">
        <v-text-field
          v-model="form.hora_salida"
          label="Salida"
          type="time"
          variant="outlined"
          density="compact"
          color="orange-darken-2"
        />
      </v-col>
    </v-row>

    <v-text-field
      v-model="form.tolerancia_min"
      label="Tolerancia (minutos)"
      type="number"
      variant="outlined"
      density="compact"
      color="orange-darken-2"
      class="mb-3"
    />

    <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-3 text-caption">
      {{ error }}
    </v-alert>

    <div class="d-flex ga-2">
      <v-btn
        v-if="turnoEditar"
        variant="outlined"
        color="grey-darken-2"
        class="text-none font-weight-medium"
        :disabled="guardando"
        @click="emit('cancelar')"
      >
        Cancelar
      </v-btn>

      <v-btn
        color="#F2690D"
        variant="flat"
        class="text-white font-weight-bold text-none flex-grow-1"
        :loading="guardando"
        @click="guardar"
      >
        {{ turnoEditar ? 'Guardar cambios' : 'Agregar turno' }}
      </v-btn>
    </div>
  </v-card>
</template>