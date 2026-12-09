<script setup>
import { computed, ref, watch } from 'vue'
import { useSustentacionForm } from '../composables/useSustentacionForm'

const props = defineProps({
  modelValue: Boolean,
  faltas: {
    type: Array,
    default: () => [],
  },
  loading: Boolean,
  error: {
    type: String,
    default: '',
  },
  sustentacion: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'guardar'])

const formRef = ref(null)

const { formulario, limpiar, obtenerDatos } = useSustentacionForm()

const esEdicion = computed(() => !!props.sustentacion)

const requerido = (valor) =>
  (valor !== null && valor !== undefined && String(valor).trim() !== '') ||
  'Este campo es obligatorio.'

const faltasOpciones = computed(() =>
  props.faltas.map((falta) => ({
    ...falta,
    etiqueta: `${formatearFecha(falta.fecha_hora_evento)} · ${falta.nombre_usuario || 'Trabajador'} · Falta`,
  })),
)

watch(
  () => props.modelValue,
  (abierto) => {
    if (!abierto) return

    if (props.sustentacion) {
      formulario.asistencia_id = props.sustentacion.asistencia_id
      formulario.fecha_sustentacion = props.sustentacion.fecha_sustentacion
      formulario.titulo = props.sustentacion.titulo
      formulario.descripcion = props.sustentacion.descripcion
    } else {
      limpiar()
    }
  },
)

function formatearFecha(fecha) {
  if (!fecha) return ''

  return new Date(fecha).toLocaleDateString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function cerrar() {
  emit('update:modelValue', false)
}

async function guardar() {
  const resultado = await formRef.value?.validate()

  if (!resultado?.valid) return

  const datos = obtenerDatos()

  // En edición no se modifica la falta asociada.
  if (esEdicion.value) {
    delete datos.asistencia_id
  }

  emit('guardar', datos)
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="620"
    persistent
    scrollable
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card rounded="lg">
      <v-card-title class="pa-4">
        <div class="text-h6 font-weight-bold">
          {{ esEdicion ? 'Editar justificación' : 'Nueva justificación' }}
        </div>

        <div class="text-body-2 text-medium-emphasis">
          {{
            esEdicion
              ? 'Actualiza los datos de la justificación.'
              : 'Registra el motivo de la inasistencia.'
          }}
        </div>
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-4">
        <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-4">
          {{ error }}
        </v-alert>

        <v-alert v-if="!esEdicion && !faltas.length" type="info" variant="tonal" class="mb-4">
          No existen faltas disponibles para justificar.
        </v-alert>

        <v-form ref="formRef" @submit.prevent="guardar">
          <!-- Selector de falta: solo al registrar -->
          <template v-if="!esEdicion">
            <v-select
              v-model="formulario.asistencia_id"
              :items="faltasOpciones"
              item-title="etiqueta"
              item-value="id_asistencia"
              label="Falta que deseas justificar"
              variant="outlined"
              prepend-inner-icon="mdi-calendar-alert"
              :rules="[requerido]"
              :disabled="loading || !faltas.length"
              no-data-text="No hay faltas disponibles"
            />
          </template>

          <v-alert v-else type="info" variant="tonal" density="compact" class="mb-4">
            La falta asociada a esta sustentación se conservará sin modificaciones.
          </v-alert>

          <v-text-field
            v-model="formulario.fecha_sustentacion"
            label="Fecha de sustentación"
            type="date"
            variant="outlined"
            prepend-inner-icon="mdi-calendar"
            :rules="[requerido]"
            :disabled="loading"
          />

          <v-text-field
            v-model="formulario.titulo"
            label="Título"
            placeholder="Ej. Justificación de inasistencia"
            variant="outlined"
            prepend-inner-icon="mdi-text"
            maxlength="150"
            counter
            :rules="[requerido]"
            :disabled="loading"
          />

          <v-textarea
            v-model="formulario.descripcion"
            label="Descripción"
            placeholder="Describe el motivo de la inasistencia..."
            variant="outlined"
            rows="4"
            auto-grow
            maxlength="500"
            counter
            :rules="[requerido]"
            :disabled="loading"
          />
        </v-form>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4 flex-wrap">
        <v-spacer />

        <v-btn variant="text" :disabled="loading" @click="cerrar"> Cancelar </v-btn>

        <v-btn
          color="#F2690D"
          :loading="loading"
          :disabled="!esEdicion && !faltas.length"
          @click="guardar"
        >
          {{ esEdicion ? 'Guardar cambios' : 'Registrar justificación' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
