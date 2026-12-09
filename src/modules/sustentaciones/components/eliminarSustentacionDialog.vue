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

function cerrar() {
  emit('update:modelValue', false)
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="440"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card rounded="lg">
      <v-card-title class="pa-4 d-flex align-center ga-2">
        <v-icon color="error" icon="mdi-delete-alert-outline" />
        <span class="text-h6 font-weight-bold"> Eliminar sustentación </span>
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-4">
        <p class="text-body-1 mb-3">¿Estás seguro de que deseas eliminar esta sustentación?</p>

        <div v-if="sustentacion" class="pa-3 rounded-lg bg-grey-lighten-4 mb-3">
          <div class="font-weight-bold">
            {{ sustentacion.titulo }}
          </div>

          <div class="text-body-2 text-medium-emphasis mt-1">
            {{ sustentacion.nombre_usuario }}
          </div>

          <v-chip
            class="mt-2"
            size="small"
            :color="
              sustentacion.estado_sustentacion === 'APROBADA'
                ? 'success'
                : sustentacion.estado_sustentacion === 'RECHAZADA'
                  ? 'error'
                  : 'warning'
            "
            variant="tonal"
          >
            {{ sustentacion.estado_sustentacion }}
          </v-chip>
        </div>

        <v-alert
          v-if="sustentacion?.estado_sustentacion === 'APROBADA'"
          type="warning"
          variant="tonal"
          density="compact"
        >
          Al eliminar esta sustentación, la falta asociada volverá a tener el estado FALTA.
        </v-alert>

        <v-alert v-else type="info" variant="tonal" density="compact">
          Esta acción no se puede deshacer.
        </v-alert>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4 flex-wrap">
        <v-spacer />

        <v-btn variant="text" :disabled="loading" @click="cerrar"> Cancelar </v-btn>

        <v-btn
          color="error"
          prepend-icon="mdi-delete-outline"
          :loading="loading"
          @click="emit('confirmar')"
        >
          Eliminar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
