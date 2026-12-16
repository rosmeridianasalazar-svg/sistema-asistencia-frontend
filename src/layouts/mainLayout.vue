<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useDisplay } from 'vuetify'
import { useAuthStore } from '@/modules/autenticacion/store/authStore'
//import { useConfiguracion } from '@/modules/configuracion/composables/useConfiguracion'
import DialogoCerrarSesion from '@/components/dialogoCerrarSesion.vue'
import CampanaNoti from '@/modules/notificaciones/components/CampanaNoti.vue'
import QrAccesoSistemaModal from '@/components/QrAccesoSistemaModal.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
// const { empresa } = useConfiguracion()

const { mdAndUp } = useDisplay()

const drawer = ref(false)
const rail = ref(false)
const dialogoCerrarSesion = ref(false)
const modalQr = ref(false)

watch(
  mdAndUp,
  (esDesktop) => {
    drawer.value = esDesktop
    if (!esDesktop) rail.value = false
  },
  { immediate: true },
)

const drawerPermanente = computed(() => mdAndUp.value)
const esModoMini = computed(() => mdAndUp.value && rail.value)

const usuario = computed(() => authStore.usuario)
const esAdmin = computed(() => {
  const rol = usuario.value?.id_rol?.nombre || usuario.value?.rol || usuario.value?.nombre_rol || ''
  return rol.trim().toLowerCase() === 'administrador'
})
const nombreCompleto = computed(() =>
  `${usuario.value?.nombre || ''} ${usuario.value?.apellido_paterno || ''}`.trim(),
)
const primerNombre = computed(() => {
  const nombre = (usuario.value?.nombre || '').trim()
  return nombre.split(/\s+/)[0] || ''
})

const menuItems = computed(() => [
  { title: 'Inicio', icon: 'mdi-view-dashboard-outline', route: 'dashboard', roles: [] },
  { title: 'Asistencias', icon: 'mdi-calendar-check-outline', route: 'asistencias', roles: [] },
  { title: 'Notificaciones', icon: 'mdi-bell-outline', route: 'notificaciones', roles: [] },
  {
    title: 'Usuarios',
    icon: 'mdi-account-group-outline',
    route: 'usuarios',
    roles: ['Administrador'],
  },
  { title: 'Horarios', icon: 'mdi-calendar-clock-outline', route: 'horarios', roles: [] },
  { title: 'Huellas', icon: 'mdi-fingerprint', route: 'huellas', roles: ['Administrador'] },
  { title: 'Cumpleaños', icon: 'mdi-cake-variant-outline', route: 'cumpleanios', roles: [] },
  {
    title: 'Página Nexos',
    icon: 'mdi-web',
    url: 'https://nexostiendas.experiencia.vip/',
    roles: [],
  },
  {
    title: 'Sustentación',
    icon: 'mdi-file-document-outline',
    route: 'sustentaciones',
  },
  {
    title: 'Configuración',
    icon: 'mdi-cog-outline',
    route: 'configuracion',
    roles: [],
  },
])

const menuFiltrado = computed(() => {
  const user = authStore.usuario
  const rolUsuario = user?.id_rol?.nombre || user?.rol || user?.nombre_rol || ''
  return menuItems.value.filter((item) => {
    if (!item.roles || item.roles.length === 0) return true
    return item.roles.includes(rolUsuario)
  })
})

function navegar(item) {
  if (item.url) {
    window.open(item.url, '_blank', 'noopener,noreferrer')
  } else {
    router.push({ name: item.route })
  }

  if (!mdAndUp.value) {
    drawer.value = false
  }
}

function salir() {
  authStore.cerrarSesion()
  router.push({ name: 'login' })
}
</script>

<template>
  <v-app-bar color="#111111" elevation="1" :height="mdAndUp ? 80 : 74">
    <v-app-bar-nav-icon color="white" @click="mdAndUp ? (rail = !rail) : (drawer = !drawer)" />
    <img
      src="https://i.postimg.cc/NGkbyD4C/nexos2-0.png"
      alt="Logo NEXOS"
      class="cursor-pointer"
      :style="{
        height: mdAndUp ? '88px' : '70px',
        width: mdAndUp ? '125px' : '140px',
        objectFit: 'contain',
        objectPosition: 'left center',
        marginLeft: mdAndUp ? '10px' : '6px',
      }"
      @click="router.push({ name: 'dashboard' })"
    />

    <v-spacer />

    <v-btn
      v-if="esAdmin"
      icon="mdi-qrcode"
      variant="text"
      color="white"
      title="QR de acceso al sistema"
      class="mr-1"
      @click="modalQr = true"
    />

    <CampanaNoti />

    <v-menu location="bottom end" transition="scale-transition" :offset="8">
      <template #activator="{ props }">
        <div
          v-bind="props"
          class="d-flex align-center ga-1 ga-sm-2 mr-2 mr-sm-4 pa-1 px-sm-2 rounded-lg cursor-pointer perfil-hover"
        >
          <v-avatar :color="authStore.colorAvatar" :size="mdAndUp ? 40 : 30" class="elevation-1">
            <span
              class="text-white font-weight-bold"
              :style="{ fontSize: mdAndUp ? '14px' : '11px' }"
            >
              {{ authStore.inicialesUsuario }}
            </span>
          </v-avatar>

          <div class="text-white d-flex align-center">
            <span
              v-if="primerNombre"
              class="text-caption text-sm-body-2 font-weight-medium ml-1 mr-1"
            >
              {{ primerNombre }}
            </span>
            <v-icon icon="mdi-chevron-down" size="18" />
          </div>
        </div>
      </template>

      <v-card min-width="220" rounded="lg" elevation="4">
        <div class="pa-3 bg-grey-lighten-4">
          <div class="text-subtitle-2 font-weight-bold text-grey-darken-4">
            {{ nombreCompleto || 'Usuario' }}
          </div>
          <div class="text-caption text-grey-darken-1 text-truncate">
            {{ usuario?.correo }}
          </div>
        </div>

        <v-divider />

        <v-list density="compact" class="pa-1">
          <v-list-item
            prepend-icon="mdi-account-circle-outline"
            title="Mi perfil"
            rounded="md"
            class="mb-1"
            @click="router.push({ name: 'perfil' })"
          />

          <v-list-item
            prepend-icon="mdi-logout"
            title="Cerrar sesión"
            base-color="error"
            rounded="md"
            @click="dialogoCerrarSesion = true"
          />
        </v-list>
      </v-card>
    </v-menu>
  </v-app-bar>

  <v-navigation-drawer
    v-model="drawer"
    :permanent="drawerPermanente"
    :temporary="!drawerPermanente"
    :rail="esModoMini"
    rail-width="72"
    color="#111111"
    width="240"
  >
    <v-list nav density="default" class="pa-3 mt-1">
      <v-list-item
        v-for="item in menuFiltrado"
        :key="item.title"
        :prepend-icon="item.icon"
        :title="item.title"
        :active="Boolean(item.route && route.name === item.route)"
        color="#F2690D"
        base-color="white"
        rounded="lg"
        class="mb-1"
        @click="navegar(item)"
      >
        <template v-if="item.url && !esModoMini" #append>
          <v-icon icon="mdi-open-in-new" size="14" style="opacity: 0.65" />
        </template>

        <v-tooltip v-if="esModoMini" activator="parent" location="end">
          {{ item.title }}
        </v-tooltip>
      </v-list-item>
    </v-list>
  </v-navigation-drawer>

  <v-main class="bg-grey-lighten-4">
    <v-container fluid class="pa-3 pa-sm-5 pa-md-6">
      <router-view />
    </v-container>
  </v-main>

  <QrAccesoSistemaModal v-model="modalQr" />
  <DialogoCerrarSesion v-model="dialogoCerrarSesion" @confirmar="salir" />
</template>

<style scoped>
.perfil-hover {
  transition: background-color 0.2s ease;
}
.perfil-hover:hover {
  background-color: rgba(255, 255, 255, 0.12);
}
</style>