<script setup>
import { useRouter } from 'vue-router'
import { reproducirSonidoNotificacion } from '@/utils/sonidoNotificacion'

defineProps({
  preferencias: { type: Object, required: true },
})

const emit = defineEmits(['restablecer', 'notificar'])
const router = useRouter()

const rutasDisponibles = [
  { title: 'Inicio (Panel principal)', value: '/dashboard' },
  { title: 'Mis asistencias', value: '/asistencias' },
  { title: 'Horarios del equipo', value: '/horarios' },
  { title: 'Notificaciones', value: '/notificaciones' },
]

function alCambiar() {
  emit('notificar', 'Preferencia guardada automáticamente.')
}

function alternarSonido(activo) {
  if (activo) reproducirSonidoNotificacion()
  alCambiar()
}

function restaurar() {
  emit('restablecer')
  emit('notificar', 'Preferencias restablecidas a valores por defecto.')
}
</script>

<template>
  <v-row>
    <!-- Navegación inicial y cuenta -->
    <v-col cols="12" md="6">
      <v-card
        rounded="lg"
        border
        elevation="0"
        class="pa-4 pa-sm-5 bg-white h-100 d-flex flex-column justify-space-between"
      >
        <div>
          <div class="d-flex align-center ga-3 mb-4">
            <v-avatar color="orange-lighten-5" rounded="lg" size="40" class="flex-shrink-0">
              <v-icon icon="mdi-home-account" color="#F2690D" size="22" />
            </v-avatar>
            <div>
              <div class="text-subtitle-1 font-weight-bold text-grey-darken-4">
                Inicio y cuenta
              </div>
              <div class="text-caption text-grey-darken-1">
                Elige dónde empezar al abrir el sistema
              </div>
            </div>
          </div>

          <div class="text-caption font-weight-bold text-grey-darken-3 mb-1">
            Vista predeterminada al iniciar sesión
          </div>
          <v-select
            v-model="preferencias.rutaInicio"
            :items="rutasDisponibles"
            variant="outlined"
            density="compact"
            color="orange-darken-2"
            hide-details
            class="mb-4"
            @update:model-value="alCambiar"
          />

          <div class="bg-grey-lighten-5 border rounded-lg pa-3 d-flex flex-column flex-sm-row justify-space-between align-sm-center ga-2">
            <div>
              <div class="text-caption font-weight-bold text-grey-darken-4">
                Datos personales y seguridad
              </div>
              <div class="text-caption text-grey-darken-1">
                Cambia tu contraseña o el color de tu avatar
              </div>
            </div>
            <v-btn
              variant="tonal"
              color="#F2690D"
              size="small"
              rounded="lg"
              append-icon="mdi-arrow-right"
              class="text-none font-weight-bold align-self-start align-self-sm-center flex-shrink-0"
              @click="router.push('/perfil')"
            >
              Ir a Perfil
            </v-btn>
          </div>
        </div>

        <div class="d-flex justify-end mt-5 pt-3 border-t">
          <v-btn
            variant="text"
            color="grey-darken-2"
            size="small"
            prepend-icon="mdi-restore"
            class="text-none font-weight-medium"
            @click="restaurar"
          >
            Restablecer valores por defecto
          </v-btn>
        </div>
      </v-card>
    </v-col>

    <!-- Notificaciones en tiempo real -->
    <v-col cols="12" md="6">
      <v-card rounded="lg" border elevation="0" class="pa-4 pa-sm-5 bg-white h-100">
        <div class="d-flex align-center ga-3 mb-4">
          <v-avatar color="orange-lighten-5" rounded="lg" size="40" class="flex-shrink-0">
            <v-icon icon="mdi-bell-ring-outline" color="#F2690D" size="22" />
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold text-grey-darken-4">
              Alertas en tiempo real
            </div>
            <div class="text-caption text-grey-darken-1">
              Configura el timbre al recibir anuncios o mensajes
            </div>
          </div>
        </div>

        <div class="d-flex justify-space-between align-center ga-2 py-2">
          <div class="flex-grow-1" style="min-width: 0">
            <div class="text-body-2 font-weight-bold text-grey-darken-4">
              Sonido de notificaciones
            </div>
            <div class="text-caption text-grey-darken-1">
              Reproducir un timbre discreto cuando llegue un mensaje nuevo
            </div>
          </div>

          <div class="d-flex align-center ga-1 flex-shrink-0">
            <v-btn
              v-if="preferencias.sonidoNotificaciones"
              icon="mdi-volume-high"
              size="x-small"
              variant="tonal"
              color="#F2690D"
              title="Probar sonido"
              @click="reproducirSonidoNotificacion"
            />
            <v-switch
              v-model="preferencias.sonidoNotificaciones"
              color="#F2690D"
              density="compact"
              hide-details
              inset
              @update:model-value="alternarSonido"
            />
          </div>
        </div>
      </v-card>
    </v-col>
  </v-row>
</template>