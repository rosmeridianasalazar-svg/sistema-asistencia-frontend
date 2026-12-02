<script setup>
import { computed, ref, watch } from 'vue'
import constanciaService from '../services/constanciaService'

const props = defineProps({
  modelValue: Boolean,
})

const emit = defineEmits(['update:modelValue', 'notificacion'])

const dialog = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
})

const practicantes = ref([])
const datosPracticante = ref(null)
const cargando = ref(false)
const generando = ref(false)
const error = ref('')

const formulario = ref({
  id_usuario: null,
  instituto: 'SENATI',
  empresa: 'NEXOS_TIENDAS',
  carrera: 'Ingeniería de Software con IA',
  modulo: 'FORMACIÓN PRÁCTICA',
  area: 'Informatica',
  cargo: 'Asistente Técnico',
  lugar_emision: 'Juliaca',
})

const empresas = [
  { title: 'Nexos Tiendas S.A.C.', value: 'NEXOS_TIENDAS' },
  { title: 'Grupo Nexos Tiendas E.I.R.L.', value: 'GRUPO_NEXOS' },
]

const institutos = ['SENATI', 'TECNOTRONIC']

const carrerasSugeridas = ['Ingeniería de Software con IA']

const areasSugeridas = ['Informatica', 'Área de Soporte Técnico']
const cargosSugeridos = ['Asistente Técnico']

const fecha = (valor) => {
  if (!valor) return 'No disponible'

  const [year, month, day] = valor.split('-')
  return `${day}/${month}/${year}`
}

async function cargarPracticantes() {
  try {
    cargando.value = true
    error.value = ''
    practicantes.value = await constanciaService.listarPracticantes()
  } catch {
    error.value = 'No se pudieron cargar los practicantes.'
  } finally {
    cargando.value = false
  }
}

async function seleccionarPracticante(idUsuario) {
  datosPracticante.value = null
  error.value = ''

  if (!idUsuario) return

  try {
    cargando.value = true
    datosPracticante.value = await constanciaService.obtenerDatos(idUsuario)
  } catch (err) {
    error.value = err.response?.data?.detail || 'No se pudieron obtener los datos del practicante.'
  } finally {
    cargando.value = false
  }
}

function cambiarInstituto() {
  formulario.value.carrera =
    formulario.value.instituto === 'SENATI' ? 'Ingeniería de Software con IA' : ''

  formulario.value.modulo = formulario.value.instituto === 'SENATI' ? 'FORMACIÓN PRÁCTICA' : ''
}

async function generarConstancia() {
  if (!datosPracticante.value) return

  try {
    generando.value = true
    error.value = ''

    const archivo = await constanciaService.generar({
      ...formulario.value,
    })

    const url = window.URL.createObjectURL(new Blob([archivo], { type: 'application/pdf' }))

    const enlace = document.createElement('a')
    enlace.href = url
    enlace.download = 'constancia_practicas.pdf'
    document.body.appendChild(enlace)
    enlace.click()
    enlace.remove()

    window.URL.revokeObjectURL(url)

    emit('notificacion', {
      mensaje: 'Constancia generada correctamente.',
      color: 'success',
    })

    dialog.value = false
  } catch (err) {
    if (err.response?.data instanceof Blob) {
      try {
        const texto = await err.response.data.text()
        const respuesta = JSON.parse(texto)
        error.value = respuesta.detail || Object.values(respuesta).flat().join(' ')
      } catch {
        error.value = 'No se pudo generar la constancia.'
      }
    } else {
      error.value = err.response?.data?.detail || 'No se pudo generar la constancia.'
    }
  } finally {
    generando.value = false
  }
}

watch(
  () => props.modelValue,
  (abierto) => {
    if (abierto) {
      formulario.value.id_usuario = null
      datosPracticante.value = null
      error.value = ''
      cargarPracticantes()
    }
  },
)
</script>

<template>
  <v-dialog v-model="dialog" max-width="750" persistent>
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between pa-4">
        <div class="d-flex align-center ga-2">
          <v-icon color="#F2690D">mdi-file-certificate-outline</v-icon>
          <span class="text-h6 font-weight-bold">Constancia de prácticas</span>
        </div>

        <v-btn icon="mdi-close" variant="text" :disabled="generando" @click="dialog = false" />
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-4">
        <v-alert v-if="error" type="error" variant="tonal" density="comfortable" class="mb-4">
          {{ error }}
        </v-alert>

        <v-row dense>
          <v-col cols="12">
            <v-select
              v-model="formulario.id_usuario"
              :items="practicantes"
              item-title="nombre_completo"
              item-value="id_usuario"
              label="Seleccionar practicante"
              variant="outlined"
              prepend-inner-icon="mdi-account-school-outline"
              :loading="cargando"
              :disabled="generando"
              @update:model-value="seleccionarPracticante"
            />
          </v-col>

          <template v-if="datosPracticante">
            <v-col cols="12" sm="6">
              <v-text-field
                label="DNI"
                :model-value="datosPracticante.usuario.dni"
                readonly
                variant="outlined"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                label="Horario asignado"
                :model-value="datosPracticante.horario"
                readonly
                variant="outlined"
              />
            </v-col>

            <v-col cols="12">
              <v-card variant="tonal" color="orange" class="pa-3 mb-2">
                <div class="text-subtitle-2 font-weight-bold mb-2">Periodo de prácticas</div>
                <div class="d-flex flex-wrap justify-space-between ga-2">
                  <span>
                    Inicio:
                    <b>{{ fecha(datosPracticante.periodo.fecha_inicio) }}</b>
                  </span>
                  <span>
                    Fin:
                    <b>{{ fecha(datosPracticante.periodo.fecha_fin) }}</b>
                  </span>
                </div>
                <v-divider class="my-3" />
                <div class="text-body-2">
                  Horas acumuladas:
                  <!-- <b>{{ datosPracticante.asistencia.total_horas }} horas</b> -->
                  <b>{{ Math.round(datosPracticante.asistencia.total_horas) }} horas</b>
                </div>
              </v-card>
            </v-col>
          </template>

          <v-col cols="12" sm="6">
            <v-select
              v-model="formulario.instituto"
              :items="institutos"
              label="Instituto"
              variant="outlined"
              @update:model-value="cambiarInstituto"
            />
          </v-col>

          <v-col cols="12" sm="6">
            <v-select
              v-model="formulario.empresa"
              :items="empresas"
              item-title="title"
              item-value="value"
              label="Empresa"
              variant="outlined"
            />
          </v-col>

          <v-col cols="12">
            <v-combobox
              v-model="formulario.carrera"
              :items="carrerasSugeridas"
              label="Carrera profesional"
              variant="outlined"
              clearable
            />
          </v-col>

          <v-col cols="12">
            <v-text-field
              v-model="formulario.modulo"
              label="Módulo de prácticas"
              variant="outlined"
            />
          </v-col>

          <v-col cols="12" sm="6">
            <v-combobox
              v-model="formulario.area"
              :items="areasSugeridas"
              label="Área o departamento"
              variant="outlined"
            />
          </v-col>

          <v-col cols="12" sm="6">
            <v-combobox
              v-model="formulario.cargo"
              :items="cargosSugeridos"
              label="Cargo desempeñado"
              variant="outlined"
            />
          </v-col>

          <v-col cols="12">
            <v-text-field
              v-model="formulario.lugar_emision"
              label="Lugar de emisión"
              variant="outlined"
            />
          </v-col>
        </v-row>
      </v-card-text>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn
          variant="outlined"
          color="grey-darken-2"
          :disabled="generando"
          @click="dialog = false"
        >
          Cancelar
        </v-btn>

        <v-btn
          color="#F2690D"
          prepend-icon="mdi-file-pdf-box"
          variant="flat"
          class="text-white"
          :loading="generando"
          :disabled="
            !datosPracticante || !formulario.carrera || !formulario.area || !formulario.cargo
          "
          @click="generarConstancia"
        >
          Generar PDF
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
