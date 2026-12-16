<!-- <script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  usuario: {
    type: Object,
    default: null,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  descargando: {
    type: Boolean,
    default: false,
  },
  respaldoDescargado: {
    type: Boolean,
    default: false,
  },
  error: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:modelValue', 'confirmar', 'descargar'])

const nombreUsuario = computed(() => {
  if (!props.usuario) return ''

  return [props.usuario.nombre, props.usuario.apellido_paterno, props.usuario.apellido_materno]
    .filter(Boolean)
    .join(' ')
})

const usuarioProtegido = computed(() => Number(props.usuario?.id_usuario) === 1)

function cerrar() {
  if (props.loading || props.descargando) return
  emit('update:modelValue', false)
}

function manejarCambioDialog(valor) {
  if (!valor && (props.loading || props.descargando)) return

  emit('update:modelValue', valor)
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    width="calc(100% - 24px)"
    max-width="500"
    persistent
    @update:model-value="manejarCambioDialog"
  >
    <v-card rounded="lg">
      <v-card-text class="pa-5 pa-sm-6">
        <div class="text-center">
          <v-avatar color="error" variant="tonal" size="64" class="mb-4">
            <v-icon icon="mdi-account-remove-outline" size="32" />
          </v-avatar>

          <div class="text-h6 font-weight-bold mb-2">¿Eliminar usuario?</div>

          <p class="text-body-2 text-medium-emphasis mb-4">
            Estás a punto de eliminar a
            <strong class="text-grey-darken-3"> {{ nombreUsuario }} </strong>.
          </p>
        </div>

        <v-alert type="warning" variant="tonal" density="comfortable" class="mb-4">
          Antes de eliminar al usuario, debes descargar un respaldo de su información. Esta acción
          eliminará también sus huellas, asistencias y asignaciones de horarios.
        </v-alert>

        <div class="text-subtitle-2 font-weight-bold mb-2">Descargar información del usuario</div>

        <v-row dense>
          <v-col cols="6">
            <v-btn
              block
              variant="outlined"
              color="red-darken-2"
              prepend-icon="mdi-file-pdf-box"
              :loading="descargando"
              :disabled="usuarioProtegido || loading || descargando"
              @click="emit('descargar', 'pdf')"
            >
              PDF
            </v-btn>
          </v-col>

          <v-col cols="6">
            <v-btn
              block
              variant="outlined"
              color="green-darken-2"
              prepend-icon="mdi-file-excel"
              :loading="descargando"
              :disabled="usuarioProtegido || loading || descargando"
              @click="emit('descargar', 'excel')"
            >
              Excel
            </v-btn>
          </v-col>
        </v-row>

        <v-alert
          v-if="respaldoDescargado"
          type="success"
          variant="tonal"
          density="comfortable"
          class="mt-4"
        >
          Respaldo descargado correctamente. Ya puedes confirmar la eliminación.
        </v-alert>

        <v-alert v-if="error" type="error" variant="tonal" density="comfortable" class="mt-4">
          {{ error }}
        </v-alert>

        <v-alert v-if="loading" type="info" variant="tonal" density="comfortable" class="mt-4">
          <div class="d-flex align-center ga-3">
            <v-progress-circular indeterminate size="22" width="2" color="info" />
            <span>
              Eliminando las huellas del dispositivo y los registros del usuario. No cierres esta
              ventana.
            </span>
          </div>
        </v-alert>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4 justify-end flex-wrap">
        <v-btn variant="text" :disabled="loading || descargando" @click="cerrar"> Cancelar </v-btn>

        <v-btn
          color="error"
          variant="flat"
          prepend-icon="mdi-delete-outline"
          :disabled="usuarioProtegido || !respaldoDescargado || descargando || loading"
          :loading="loading"
          @click="emit('confirmar')"
        >
          Eliminar usuario
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template> -->

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  usuario: {
    type: Object,
    default: null,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  descargando: {
    type: Boolean,
    default: false,
  },
  respaldoDescargado: {
    type: Boolean,
    default: false,
  },
  error: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:modelValue', 'confirmar', 'descargar'])

const nombreUsuario = computed(() => {
  if (!props.usuario) return ''

  return [props.usuario.nombre, props.usuario.apellido_paterno, props.usuario.apellido_materno]
    .filter(Boolean)
    .join(' ')
})

const usuarioProtegido = computed(() => Number(props.usuario?.id_usuario) === 1)

// Solo exige respaldo si el usuario tiene asistencias registradas
const requiereRespaldo = computed(() => Boolean(props.usuario?.tiene_asistencias))

const puedeEliminar = computed(() => {
  if (usuarioProtegido.value || props.descargando || props.loading) return false
  if (requiereRespaldo.value && !props.respaldoDescargado) return false
  return true
})

function cerrar() {
  if (props.loading || props.descargando) return
  emit('update:modelValue', false)
}

function manejarCambioDialog(valor) {
  if (!valor && (props.loading || props.descargando)) return

  emit('update:modelValue', valor)
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    width="calc(100% - 24px)"
    max-width="500"
    persistent
    @update:model-value="manejarCambioDialog"
  >
    <v-card rounded="lg">
      <v-card-text class="pa-5 pa-sm-6">
        <div class="text-center">
          <v-avatar color="error" variant="tonal" size="64" class="mb-4">
            <v-icon icon="mdi-account-remove-outline" size="32" />
          </v-avatar>

          <div class="text-h6 font-weight-bold mb-2">¿Eliminar usuario?</div>

          <p class="text-body-2 text-medium-emphasis mb-4">
            Estás a punto de eliminar a
            <strong class="text-grey-darken-3"> {{ nombreUsuario }} </strong>.
          </p>
        </div>

        <!-- CASO 1: Usuario CON asistencias (exige respaldo) -->
        <template v-if="requiereRespaldo">
          <v-alert type="warning" variant="tonal" density="comfortable" class="mb-4">
            Este usuario tiene asistencias registradas. Antes de eliminarlo, debes descargar un
            respaldo de su información. Esta acción eliminará también sus huellas, asistencias y
            asignaciones de horarios.
          </v-alert>

          <div class="text-subtitle-2 font-weight-bold mb-2">Descargar información del usuario</div>

          <v-row dense>
            <v-col cols="6">
              <v-btn
                block
                variant="outlined"
                color="red-darken-2"
                prepend-icon="mdi-file-pdf-box"
                :loading="descargando"
                :disabled="usuarioProtegido || loading || descargando"
                @click="emit('descargar', 'pdf')"
              >
                PDF
              </v-btn>
            </v-col>

            <v-col cols="6">
              <v-btn
                block
                variant="outlined"
                color="green-darken-2"
                prepend-icon="mdi-file-excel"
                :loading="descargando"
                :disabled="usuarioProtegido || loading || descargando"
                @click="emit('descargar', 'excel')"
              >
                Excel
              </v-btn>
            </v-col>
          </v-row>

          <v-alert
            v-if="respaldoDescargado"
            type="success"
            variant="tonal"
            density="comfortable"
            class="mt-4"
          >
            Respaldo descargado correctamente. Ya puedes confirmar la eliminación.
          </v-alert>
        </template>

        <!-- CASO 2: Usuario SIN asistencias (eliminación directa) -->
        <v-alert v-else type="info" variant="tonal" density="comfortable" class="mb-2">
          Este usuario no tiene asistencias registradas. Al confirmar, se eliminará su cuenta junto
          con sus huellas del sensor y asignaciones de horarios.
        </v-alert>

        <v-alert v-if="error" type="error" variant="tonal" density="comfortable" class="mt-4">
          {{ error }}
        </v-alert>

        <v-alert v-if="loading" type="info" variant="tonal" density="comfortable" class="mt-4">
          <div class="d-flex align-center ga-3">
            <v-progress-circular indeterminate size="22" width="2" color="info" />
            <span>
              Eliminando las huellas del dispositivo y los registros del usuario. No cierres esta
              ventana.
            </span>
          </div>
        </v-alert>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4 justify-end flex-wrap">
        <v-btn variant="text" :disabled="loading || descargando" @click="cerrar"> Cancelar </v-btn>

        <v-btn
          color="error"
          variant="flat"
          prepend-icon="mdi-delete-outline"
          :disabled="!puedeEliminar"
          :loading="loading"
          @click="emit('confirmar')"
        >
          Eliminar usuario
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
