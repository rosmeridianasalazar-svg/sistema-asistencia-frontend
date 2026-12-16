<script setup>
import { ref } from 'vue'

const props = defineProps({
  modelValue: Boolean,
  urlSistema: {
    type: String,
    default: 'https://sistema-asistencia-frontend-ruby.vercel.app',
  },
})

const emit = defineEmits(['update:modelValue'])
const copiado = ref(false)

function cerrar() {
  copiado.value = false
  emit('update:modelValue', false)
}

async function copiarEnlace() {
  try {
    await navigator.clipboard.writeText(props.urlSistema)
    copiado.value = true
    setTimeout(() => {
      copiado.value = false
    }, 2000)
  } catch {
    copiado.value = false
  }
}
</script>

<template>
  <v-dialog :model-value="modelValue" @update:model-value="cerrar" max-width="380">
    <v-card rounded="lg" class="pa-5 text-center">
      <div class="d-flex justify-space-between align-center mb-2">
        <span class="text-subtitle-1 font-weight-bold text-grey-darken-4">Acceso rápido al sistema</span>
        <v-btn icon="mdi-close" variant="text" density="compact" @click="cerrar" />
      </div>

      <p class="text-caption text-grey-darken-1 mb-4">
        Escanea el código QR para abrir la plataforma de <strong>Nexos Tiendas S.A.C</strong> al instante.
      </p>

      <div class="d-flex justify-center pa-3 rounded-lg border bg-white mb-4">
        <v-img src="/qr-code.png" alt="QR de acceso al sistema NEXOS tiendas sac" width="220" height="220" contain />
      </div>

      <div class="d-flex justify-center ga-2">
        <v-btn
          variant="outlined"
          color="grey-darken-3"
          size="small"
          rounded="lg"
          :prepend-icon="copiado ? 'mdi-check' : 'mdi-content-copy'"
          class="text-none font-weight-medium"
          @click="copiarEnlace"
        >
          {{ copiado ? 'Enlace copiado' : 'Copiar enlace' }}
        </v-btn>

        <v-btn
          color="#F2690D"
          variant="flat"
          size="small"
          rounded="lg"
          class="text-white text-none font-weight-bold px-4"
          @click="cerrar"
        >
          Listo
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>s