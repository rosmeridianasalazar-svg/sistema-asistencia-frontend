<script setup>
import { useAuthStore } from '@/modules/autenticacion/store/authStore'
import PanelInteligencia from '../components/panelAsistencia.vue'

import '../styles/inicio.css'

const authStore = useAuthStore()
</script>

<template>
  <v-container fluid class="pa-0">
    <!-- Bienvenida -->
    <div class="mb-6">
      <div class="title text-h1 font-weight-bold">
        Bienvenido al sistema de control de asistencia
      </div>
    </div>

    <!-- Perfil del usuario -->
    <v-card rounded="lg" elevation="1" class="pa-5 mb-6">
      <div class="d-flex align-center ga-3">
        <v-avatar color="white" size="88">
          <v-icon icon="mdi-account" color="#F2690D" />
        </v-avatar>

        <div>
          <div class="font-weight-bold">
            {{ authStore.usuario?.nombre }}
            {{ authStore.usuario?.apellido_paterno }}
          </div>

          <div class="text-caption text-medium-emphasis">
            {{ authStore.usuario?.correo }}
          </div>
          <!-- rol -->
          <div class="text-caption text-medium-emphasis">
            {{ authStore.usuario?.rol }}
          </div>
        </div>
      </div>

      <v-divider class="my-4" />
    </v-card>

    <!-- Panel de inteligencia artificial -->
    <PanelInteligencia />
  </v-container>
</template>
