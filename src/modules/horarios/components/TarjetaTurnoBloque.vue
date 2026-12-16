<script setup>
import { computed } from 'vue'

const props = defineProps({
  bloque: { type: Object, required: true },
  esAdmin: { type: Boolean, default: false },
  variante: { type: String, default: 'manana' }, // 'manana' | 'tarde'
  compacto: { type: Boolean, default: true },
})

defineEmits(['editar', 'eliminar'])

const claseTarjeta = computed(() => {
  if (props.bloque.esMio) return 'bloque-mio'
  if (props.variante === 'tarde') return 'bloque-tarde'
  if (props.bloque.esCompleto) return 'bloque-completo'
  return 'bloque-manana'
})

const colorReloj = computed(() => {
  if (props.bloque.esMio) return '#F2690D'
  if (props.variante === 'tarde') return 'blue-darken-2'
  if (props.bloque.esCompleto) return 'green-darken-3'
  return 'amber-darken-4'
})
</script>

<template>
  <div class="rounded-md bloque-turno" :class="[claseTarjeta, compacto ? 'px-2 py-1' : 'pa-2']">
    <div v-if="compacto" class="d-flex align-center justify-space-between ga-1">
      <span class="text-caption font-weight-medium text-grey-darken-4 text-truncate">
        {{ bloque.usuario_nombre }}
      </span>
      <span v-if="bloque.esCompleto" class="dot-completo" title="Jornada completa" />
    </div>

    <template v-else>
      <div class="d-flex justify-space-between align-start ga-1">
        <div class="text-caption font-weight-bold text-grey-darken-4 leading-tight">
          {{ bloque.usuario_nombre }}
        </div>

        <div v-if="esAdmin" class="d-flex align-center">
          <v-btn
            icon="mdi-pencil-outline"
            size="x-small"
            variant="text"
            color="grey-darken-1"
            density="compact"
            title="Editar asignación"
            @click="$emit('editar')"
          />
          <v-btn
            icon="mdi-close"
            size="x-small"
            variant="text"
            color="grey-darken-1"
            density="compact"
            title="Quitar asignación"
            @click="$emit('eliminar')"
          />
        </div>
      </div>

      <div class="text-caption text-grey-darken-1 mb-1" style="font-size: 11px !important">
        {{ bloque.usuario_rol }}
      </div>

      <div class="d-flex align-center ga-1 mt-1">
        <v-icon icon="mdi-clock-outline" size="13" :color="colorReloj" />
        <span
          class="font-weight-medium"
          style="font-size: 11px"
          :style="{ color: bloque.esMio ? '#F2690D' : '#212121' }"
        >
          {{ bloque.rangoHora }}
        </span>
      </div>

      <div v-if="variante === 'manana' && bloque.esCompleto" class="mt-1">
        <v-chip
          size="x-small"
          color="green-darken-3"
          variant="tonal"
          class="font-weight-bold px-2"
          style="height: 18px; font-size: 10px"
        >
          Jornada completa
        </v-chip>
      </div>

      <div class="text-truncate text-grey mt-1" style="font-size: 10.5px">
        {{ bloque.horario_detalle?.nombre }}
      </div>
    </template>
  </div>
</template>

<style scoped>
.bloque-turno {
  border: 1px solid #eeeeee;
  transition: transform 0.15s ease;
}
.bloque-completo {
  background-color: #f6fbf7;
  border-color: #d7ecd9;
  border-left: 3px solid #2e7d32;
}
.bloque-manana {
  background-color: #fffdf7;
  border-left: 3px solid #ffb300;
}
.bloque-tarde {
  background-color: #f2f7fd;
  border-color: #d8e7fa;
  border-left: 3px solid #1976d2;
}
.bloque-mio {
  background-color: #fffaf5;
  border-color: #ffd8b8;
  border-left: 3px solid #F2690D;
}
.dot-completo {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: #2e7d32;
  flex-shrink: 0;
}
.leading-tight {
  line-height: 1.25;
}
</style>