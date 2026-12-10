<script setup>
import { ref } from 'vue'
import horarioService from '../services/horarioService'

const props = defineProps({
  modelValue: Boolean,
  bloque: { type: Object, default: null },
  dia: { type: Number, default: null },
})

const emit = defineEmits(['update:modelValue', 'eliminado', 'error'])

const eliminando = ref(false)

function cerrar() {
  emit('update:modelValue', false)
}

async function eliminar(soloEsteDia) {
  if (!props.bloque) return
  eliminando.value = true
  try {
    await horarioService.eliminarAsignacion(props.bloque.id_asignacion, soloEsteDia ? props.dia : null)
    emit('eliminado', soloEsteDia ? 'Día quitado del horario.' : 'Asignación semanal eliminada.')
    cerrar()
  } catch {
    emit('error', 'No se pudo eliminar la asignación.')
  } finally {
    eliminando.value = false
  }
}
</script>

<template>
  <v-dialog :model-value="modelValue" @update:model-value="cerrar" max-width="430">
    <v-card rounded="lg" class="pa-5">
      <div class="d-flex align-center ga-3 mb-3">
        <v-avatar color="red-lighten-5" size="42">
          <v-icon icon="mdi-calendar-remove-outline" color="error" size="22" />
        </v-avatar>
        <div>
          <div class="text-subtitle-1 font-weight-bold text-grey-darken-4">Quitar asignación</div>
          <div class="text-caption text-grey-darken-1">Elige si deseas quitar solo este día o toda la semana</div>
        </div>
      </div>

      <p class="text-body-2 text-grey-darken-3 mb-4">
        Horario de <strong>{{ bloque?.usuario_nombre }}</strong>
      </p>

      <div class="d-flex flex-wrap justify-end ga-2">
        <v-btn variant="text" color="grey-darken-1" class="text-none" :disabled="eliminando" @click="cerrar">
          Cancelar
        </v-btn>
        <v-btn
          v-if="dia !== null"
          color="warning"
          variant="tonal"
          class="font-weight-bold text-none"
          :loading="eliminando"
          @click="eliminar(true)"
        >
          Solo este día
        </v-btn>
        <v-btn color="error" variant="flat" class="text-white font-weight-bold text-none" :loading="eliminando" @click="eliminar(false)">
          Toda la semana
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>