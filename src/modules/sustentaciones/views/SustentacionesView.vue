<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useAuthStore } from '@/modules/autenticacion/store/authStore'
import { useSustentaciones } from '../composables/useSustentaciones'

import SustentacionesTabla from '../components/sustentacionesTabla.vue'
import SustentacionForm from '../components/sustentacionForm.vue'
import VerificarSustentacionDialog from '../components/verificarSustentacionDialog.vue'
import EliminarSustentacionDialog from '../components/eliminarSustentacionDialog.vue'

import '../styles/sustentaciones.css'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const {
  faltas,
  sustentaciones,
  cargando,
  guardando,
  verificando,
  actualizando,
  eliminando,
  error,
  mensaje,
  cargarDatos,
  registrar,
  verificar,
  editar,
  eliminar,
  limpiarMensajes,
} = useSustentaciones()

// Diálogos
const dialogFormulario = ref(false)
const dialogVerificar = ref(false)
const dialogEliminar = ref(false)

// Registros seleccionados
const sustentacionSeleccionada = ref(null)
const sustentacionEditar = ref(null)
const sustentacionEliminar = ref(null)

// Rol del usuario
const rol = computed(
  () =>
    authStore.usuario?.id_rol?.nombre ||
    authStore.usuario?.rol ||
    authStore.usuario?.nombre_rol ||
    '',
)

const esAdministrador = computed(() => rol.value === 'Administrador')

// Usuario que se consulta
const usuarioId = computed(() => {
  if (esAdministrador.value) {
    return route.params.usuarioId ? Number(route.params.usuarioId) : null
  }

  return Number(authStore.usuario?.id_usuario)
})

const esHistorialTrabajador = computed(
  () => esAdministrador.value && Boolean(route.params.usuarioId),
)

const titulo = computed(() =>
  esHistorialTrabajador.value ? 'Justificaciones del trabajador' : 'Gestión de sustentaciones',
)

// Carga inicial
onMounted(() => {
  cargarDatos(usuarioId.value)
})

watch(usuarioId, (nuevoId) => {
  cargarDatos(nuevoId)
})

// Navegación
function volver() {
  router.back()
}

// Registrar nueva sustentación
function abrirFormulario() {
  limpiarMensajes()
  sustentacionEditar.value = null
  dialogFormulario.value = true
}

// Editar sustentación
function abrirEditar(sustentacion) {
  limpiarMensajes()
  sustentacionEditar.value = sustentacion
  dialogFormulario.value = true
}

// Guardar registro nuevo o modificación
async function guardarSustentacion(datos) {
  let resultado

  if (sustentacionEditar.value) {
    resultado = await editar(sustentacionEditar.value.id_sustentacion, datos)
  } else {
    resultado = await registrar(datos)
  }

  if (resultado) {
    dialogFormulario.value = false
    sustentacionEditar.value = null
  }
}

// Revisar sustentación
function abrirVerificacion(sustentacion) {
  limpiarMensajes()
  sustentacionSeleccionada.value = sustentacion
  dialogVerificar.value = true
}

async function confirmarVerificacion(estado) {
  if (!sustentacionSeleccionada.value) return

  const resultado = await verificar(sustentacionSeleccionada.value.id_sustentacion, estado)

  if (resultado) {
    dialogVerificar.value = false
    sustentacionSeleccionada.value = null
  }
}

// Eliminar sustentación
function abrirEliminar(sustentacion) {
  limpiarMensajes()
  sustentacionEliminar.value = sustentacion
  dialogEliminar.value = true
}

async function confirmarEliminar() {
  if (!sustentacionEliminar.value) return

  const resultado = await eliminar(sustentacionEliminar.value.id_sustentacion)

  if (resultado) {
    dialogEliminar.value = false
    sustentacionEliminar.value = null
  }
}

// Cerrar diálogos
function cerrarFormulario(abierto) {
  dialogFormulario.value = abierto

  if (!abierto) {
    sustentacionEditar.value = null
    limpiarMensajes()
  }
}

function cerrarVerificacion(abierto) {
  dialogVerificar.value = abierto

  if (!abierto) {
    sustentacionSeleccionada.value = null
    limpiarMensajes()
  }
}

function cerrarEliminar(abierto) {
  dialogEliminar.value = abierto

  if (!abierto) {
    sustentacionEliminar.value = null
    limpiarMensajes()
  }
}
</script>

<template>
  <v-container fluid class="pa-4 pa-md-6 sustentaciones-view">
    <!-- Encabezado -->
    <div class="d-flex flex-wrap align-center ga-3 mb-5">
      <v-btn
        v-if="esHistorialTrabajador"
        color="#F2690D"
        prepend-icon="mdi-arrow-left"
        variant="outlined"
        @click="volver"
      >
        Regresar
      </v-btn>

      <div class="flex-grow-1">
        <div class="text-h5 font-weight-bold">
          {{ titulo }}
        </div>

        <div class="text-body-2 text-medium-emphasis">
          Consulta y administra las justificaciones de inasistencia.
        </div>
      </div>

      <v-btn
        v-if="!esAdministrador"
        color="#F2690D"
        prepend-icon="mdi-plus"
        @click="abrirFormulario"
      >
        Nueva justificación
      </v-btn>

      <v-btn v-else color="#F2690D" prepend-icon="mdi-plus" @click="abrirFormulario">
        Nueva justificación
      </v-btn>
    </div>

    <!-- Mensajes -->
    <v-alert
      v-if="error && !dialogFormulario && !dialogVerificar && !dialogEliminar"
      type="error"
      variant="tonal"
      closable
      class="mb-4"
      @click:close="limpiarMensajes"
    >
      {{ error }}
    </v-alert>

    <v-alert
      v-if="mensaje"
      type="success"
      variant="tonal"
      closable
      class="mb-4"
      @click:close="limpiarMensajes"
    >
      {{ mensaje }}
    </v-alert>

    <!-- Resumen -->
    <v-row class="mb-2">
      <v-col cols="12" sm="6" md="4">
        <v-card rounded="lg" border flat class="pa-4">
          <div class="d-flex align-center ga-3">
            <v-avatar color="warning" variant="tonal">
              <v-icon icon="mdi-clock-outline" />
            </v-avatar>

            <div>
              <div class="text-body-2 text-medium-emphasis">Pendientes</div>

              <div class="text-h5 font-weight-bold">
                {{
                  sustentaciones.filter((item) => item.estado_sustentacion === 'PENDIENTE').length
                }}
              </div>
            </div>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="4">
        <v-card rounded="lg" border flat class="pa-4">
          <div class="d-flex align-center ga-3">
            <v-avatar color="success" variant="tonal">
              <v-icon icon="mdi-check-circle-outline" />
            </v-avatar>

            <div>
              <div class="text-body-2 text-medium-emphasis">Aprobadas</div>

              <div class="text-h5 font-weight-bold">
                {{
                  sustentaciones.filter((item) => item.estado_sustentacion === 'APROBADA').length
                }}
              </div>
            </div>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="4">
        <v-card rounded="lg" border flat class="pa-4">
          <div class="d-flex align-center ga-3">
            <v-avatar color="error" variant="tonal">
              <v-icon icon="mdi-close-circle-outline" />
            </v-avatar>

            <div>
              <div class="text-body-2 text-medium-emphasis">Rechazadas</div>

              <div class="text-h5 font-weight-bold">
                {{
                  sustentaciones.filter((item) => item.estado_sustentacion === 'RECHAZADA').length
                }}
              </div>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Historial -->
    <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-3">
      <div class="text-h6 font-weight-bold">Historial de justificaciones</div>

      <v-btn
        icon="mdi-refresh"
        variant="text"
        :loading="cargando"
        aria-label="Actualizar sustentaciones"
        @click="cargarDatos(usuarioId)"
      />
    </div>

    <SustentacionesTabla
      :sustentaciones="sustentaciones"
      :loading="cargando"
      :administrador="esAdministrador"
      @verificar="abrirVerificacion"
      @editar="abrirEditar"
      @eliminar="abrirEliminar"
    />

    <!-- Registrar y editar -->
    <SustentacionForm
      :model-value="dialogFormulario"
      :faltas="faltas"
      :sustentacion="sustentacionEditar"
      :loading="guardando || actualizando"
      :error="error"
      @update:model-value="cerrarFormulario"
      @guardar="guardarSustentacion"
    />

    <!-- Verificar -->
    <VerificarSustentacionDialog
      :model-value="dialogVerificar"
      :sustentacion="sustentacionSeleccionada"
      :loading="verificando"
      @update:model-value="cerrarVerificacion"
      @confirmar="confirmarVerificacion"
    />

    <!-- Eliminar -->
    <EliminarSustentacionDialog
      :model-value="dialogEliminar"
      :sustentacion="sustentacionEliminar"
      :loading="eliminando"
      @update:model-value="cerrarEliminar"
      @confirmar="confirmarEliminar"
    />
  </v-container>
</template>
