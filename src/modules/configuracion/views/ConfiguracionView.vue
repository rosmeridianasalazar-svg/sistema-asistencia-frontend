<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/modules/autenticacion/store/authStore'
import { useConfiguracion } from '../composables/useConfiguracion'
import PreferenciasUsuarioTab from '../components/PreferenciasUsuarioTab.vue'
import ParametrosEmpresaTab from '../components/ParametrosEmpresaTab.vue'

const authStore = useAuthStore()
const { preferencias, empresa, guardarEmpresa, restablecerPreferencias } = useConfiguracion()

const tabActiva = ref('preferencias')
const snackbar = ref({ visible: false, texto: '' })

const esAdmin = computed(() => {
  const rol =
    authStore.usuario?.id_rol?.nombre ||
    authStore.usuario?.rol ||
    authStore.usuario?.nombre_rol ||
    ''
  return rol.trim().toLowerCase() === 'administrador'
})

function mostrarAviso(texto) {
  snackbar.value = { visible: true, texto }
}
</script>

<template>
  <div>
    <div class="mb-5">
      <h1 class="text-h5 font-weight-bold text-grey-darken-4">Configuración</h1>
      <p class="text-body-2 text-grey-darken-1 mb-0">
        {{
          esAdmin
            ? 'Administra tus preferencias personales y las reglas generales de NEXOS'
            : 'Personaliza las preferencias visuales y alertas de tu cuenta'
        }}
      </p>
    </div>
    <v-tabs v-if="esAdmin" v-model="tabActiva" color="#F2690D" class="mb-5 border-b">
      <v-tab value="preferencias" class="text-none font-weight-bold">
        <v-icon start icon="mdi-tune" size="18" />
        Mis preferencias
      </v-tab>
      <v-tab value="empresa" class="text-none font-weight-bold">
        <v-icon start icon="mdi-domain" size="18" />
        Empresa y Sistema
      </v-tab>
    </v-tabs>

    <PreferenciasUsuarioTab
      v-if="tabActiva === 'preferencias' || !esAdmin"
      :preferencias="preferencias"
      @restablecer="restablecerPreferencias"
      @notificar="mostrarAviso"
    />

    <ParametrosEmpresaTab
      v-if="esAdmin && tabActiva === 'empresa'"
      :empresa="empresa"
      @guardar="guardarEmpresa"
      @notificar="mostrarAviso"
    />

    <v-snackbar
      v-model="snackbar.visible"
      color="success"
      location="bottom right"
      timeout="3000"
      rounded="lg"
    >
      {{ snackbar.texto }}
      <template #actions>
        <v-btn icon="mdi-close" variant="text" size="small" color="white" @click="snackbar.visible = false" />
      </template>
    </v-snackbar>
  </div>
</template>