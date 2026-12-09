<script setup>
import { computed } from 'vue'

const props = defineProps({
  sustentaciones: {
    type: Array,
    default: () => [],
  },
  loading: Boolean,
  administrador: Boolean,
})

const emit = defineEmits(['verificar', 'editar', 'eliminar'])

const headers = computed(() => {
  const baseHeaders = [
    { title: 'Trabajador', key: 'nombre_usuario' },
    { title: 'Fecha', key: 'fecha_sustentacion' },
    { title: 'Título', key: 'titulo' },
    { title: 'Falta', key: 'fecha_falta' },
    { title: 'Estado', key: 'estado_sustentacion' },
  ]

  if (props.administrador) {
    baseHeaders.push({ title: 'Acciones', key: 'acciones', sortable: false })
  }

  return baseHeaders
})

function colorEstado(estado) {
  return (
    {
      PENDIENTE: 'warning',
      APROBADA: 'success',
      RECHAZADA: 'error',
    }[estado] || 'grey'
  )
}

function formatearFecha(fecha) {
  if (!fecha) return '—'

  return new Date(fecha).toLocaleDateString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}
</script>

<template>
  <div class="sustentaciones-tabla">
    <!-- Escritorio -->
    <div class="d-none d-md-block">
      <v-card rounded="lg" border flat>
        <v-data-table
          :headers="headers"
          :items="sustentaciones"
          :loading="loading"
          item-value="id_sustentacion"
          no-data-text="No hay sustentaciones registradas"
          loading-text="Cargando sustentaciones..."
        >
          <template #[`item.fecha_sustentacion`]="{ item }">
            {{ formatearFecha(item.fecha_sustentacion) }}
          </template>

          <template #[`item.fecha_falta`]="{ item }">
            {{ formatearFecha(item.fecha_falta) }}
          </template>

          <template #[`item.estado_sustentacion`]="{ item }">
            <v-chip size="small" :color="colorEstado(item.estado_sustentacion)" variant="tonal">
              {{ item.estado_sustentacion }}
            </v-chip>
          </template>

          <template #[`item.acciones`]="{ item }">
            <div class="d-flex align-center">
              <template v-if="administrador">
                <v-btn
                  icon="mdi-pencil-outline"
                  color="primary"
                  variant="text"
                  size="small"
                  aria-label="Editar sustentación"
                  @click="emit('editar', item)"
                />

                <v-btn
                  icon="mdi-delete-outline"
                  color="error"
                  variant="text"
                  size="small"
                  aria-label="Eliminar sustentación"
                  @click="emit('eliminar', item)"
                />

                <v-btn
                  v-if="item.estado_sustentacion === 'PENDIENTE'"
                  icon="mdi-clipboard-check-outline"
                  color="#F2690D"
                  variant="text"
                  size="small"
                  aria-label="Revisar sustentación"
                  @click="emit('verificar', item)"
                />
              </template>

              <span v-else class="text-medium-emphasis">—</span>
            </div>
          </template>
        </v-data-table>
      </v-card>
    </div>

    <!-- Celular -->
    <div class="d-md-none">
      <v-progress-linear v-if="loading" indeterminate color="#F2690D" class="mb-3" />

      <div v-if="!loading && !sustentaciones.length" class="text-center text-medium-emphasis pa-6">
        No hay sustentaciones registradas.
      </div>

      <v-card
        v-for="item in sustentaciones"
        :key="item.id_sustentacion"
        rounded="lg"
        border
        flat
        class="mb-3"
      >
        <v-card-text class="pa-4">
          <div class="d-flex justify-space-between align-start ga-2 mb-3">
            <div class="font-weight-bold text-body-1">
              {{ item.nombre_usuario }}
            </div>

            <v-chip size="small" :color="colorEstado(item.estado_sustentacion)" variant="tonal">
              {{ item.estado_sustentacion }}
            </v-chip>
          </div>

          <div class="text-subtitle-2 mb-2">
            {{ item.titulo }}
          </div>

          <div class="text-body-2 text-medium-emphasis mb-3">
            {{ item.descripcion }}
          </div>

          <v-divider class="mb-3" />

          <div class="d-flex justify-space-between text-body-2 mb-2">
            <span class="text-medium-emphasis">Sustentación</span>
            <span>{{ formatearFecha(item.fecha_sustentacion) }}</span>
          </div>

          <div class="d-flex justify-space-between text-body-2">
            <span class="text-medium-emphasis">Fecha de falta</span>
            <span>{{ formatearFecha(item.fecha_falta) }}</span>
          </div>

          <template v-if="administrador">
            <v-divider class="my-3" />

            <div class="d-flex flex-wrap ga-2">
              <v-btn
                color="primary"
                variant="tonal"
                prepend-icon="mdi-pencil-outline"
                size="small"
                @click="emit('editar', item)"
              >
                Editar
              </v-btn>

              <v-btn
                color="error"
                variant="tonal"
                prepend-icon="mdi-delete-outline"
                size="small"
                @click="emit('eliminar', item)"
              >
                Eliminar
              </v-btn>

              <v-btn
                v-if="item.estado_sustentacion === 'PENDIENTE'"
                color="#F2690D"
                variant="tonal"
                prepend-icon="mdi-clipboard-check-outline"
                size="small"
                @click="emit('verificar', item)"
              >
                Revisar
              </v-btn>
            </div>
          </template>
        </v-card-text>
      </v-card>
    </div>
  </div>
</template>
