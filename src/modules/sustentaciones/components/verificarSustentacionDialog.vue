<script setup>
defineProps({
  modelValue: Boolean,
  sustentacion: {
    type: Object,
    default: null,
  },
  loading: Boolean,
})

const emit = defineEmits(['update:modelValue', 'confirmar'])
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="440"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card rounded="lg">
      <v-card-title class="pa-4"> Revisar justificación </v-card-title>

      <v-divider />

      <v-card-text class="pa-4">
        ¿Qué decisión deseas aplicar a esta solicitud?

        <div v-if="sustentacion" class="pa-3 rounded-lg bg-grey-lighten-4 mt-3">
          <div class="font-weight-medium">
            {{ sustentacion.nombre_usuario }}
          </div>

          <div class="text-body-2">
            {{ sustentacion.titulo }}
          </div>

          <div class="text-body-2 text-medium-emphasis mt-2">
            {{ sustentacion.descripcion }}
          </div>
        </div>

        <v-alert type="info" variant="tonal" density="compact" class="mt-3">
          Si apruebas, la falta asociada cambiará a JUSTIFICADO.
        </v-alert>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4 flex-wrap">
        <v-spacer />

        <v-btn variant="text" :disabled="loading" @click="emit('update:modelValue', false)">
          Cancelar
        </v-btn>

        <v-btn
          color="error"
          variant="outlined"
          :loading="loading"
          :disabled="loading"
          @click="emit('confirmar', 'RECHAZADA')"
        >
          Rechazar
        </v-btn>

        <v-btn
          color="#F2690D"
          :loading="loading"
          :disabled="loading"
          @click="emit('confirmar', 'APROBADA')"
        >
          Aprobar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
