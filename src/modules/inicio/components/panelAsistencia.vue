<script setup>
import { computed, onMounted } from 'vue'

import { useAuthStore } from '@/modules/autenticacion/store/authStore'
import { useInteligencia } from '../composables/useInteligencia'
import GraficoAsistencia from './graficoAsistencia.vue'
import '../styles/inicio.css'

const authStore = useAuthStore()

const {
  esAdministrador,
  cargando,
  error,
  trabajadores,
  analisis,
  estadisticas,
  tieneDatos,
  clasificacion,
  trabajadorSeleccionado,
  resumenGeneral,
  cargarDatos,
  seleccionarTrabajador,
} = useInteligencia(authStore.usuario?.rol)

onMounted(cargarDatos)

// Lista de trabajadores para el buscador.
const opcionesTrabajadores = computed(() =>
  trabajadores.value.map((trabajador) => ({
    title: trabajador.nombre,
    value: trabajador.id_usuario,
    subtitle: trabajador.rol,
  })),
)

// Nombre de la clasificación.
const nombreClasificacion = computed(() => {
  if (!analisis.value) return ''

  return clasificacion.value === 'DATOS_INSUFICIENTES' ? 'Datos insuficientes' : clasificacion.value
})

// Selección o limpieza del trabajador.
const cambiarTrabajador = (idUsuario) => {
  seleccionarTrabajador(idUsuario)
}
</script>

<template>
  <section class="inteligencia-panel">
    <!-- ENCABEZADO -->
    <div class="d-flex flex-wrap align-center justify-space-between mb-5 ga-3">
      <div>
        <h2 class="text-h5 font-weight-bold">Asistencias</h2>

        <p class="text-body-2 text-medium-emphasis">
          Análisis del comportamiento de asistencia del personal.
        </p>
      </div>

      <v-btn
        variant="outlined"
        color="primary"
        prepend-icon="mdi-refresh"
        :loading="cargando"
        @click="cargarDatos"
      >
        Actualizar
      </v-btn>
    </div>

    <!-- ERROR -->
    <v-alert v-if="error" type="error" variant="tonal" class="mb-5">
      {{ error }}
    </v-alert>

    <!-- CARGA INICIAL -->
    <div v-if="cargando && !analisis && !trabajadores.length" class="py-8 text-center">
      <v-progress-circular indeterminate color="primary" />

      <p class="mt-3 text-medium-emphasis">Cargando información...</p>
    </div>

    <template v-else>
      <!-- ================================= -->
      <!-- PANEL DEL ADMINISTRADOR -->
      <!-- ================================= -->

      <template v-if="esAdministrador">
        <h3 class="text-subtitle-1 font-weight-bold mb-3">Resumen general</h3>

        <!-- RESUMEN SIN REPETIR CLASIFICACIONES -->
        <v-row class="mb-4">
          <v-col cols="12" sm="4">
            <v-card rounded="lg" class="stat-card pa-4">
              <div class="text-caption text-medium-emphasis">Trabajadores registrados</div>

              <div class="text-h4 font-weight-bold">
                {{ resumenGeneral.total }}
              </div>
            </v-card>
          </v-col>

          <v-col cols="12" sm="4">
            <v-card rounded="lg" class="stat-card pa-4">
              <div class="text-caption text-medium-emphasis">Trabajadores clasificados</div>

              <div class="text-h4 font-weight-bold text-success">
                {{ resumenGeneral.evaluados }}
              </div>
            </v-card>
          </v-col>

          <v-col cols="12" sm="4">
            <v-card rounded="lg" class="stat-card pa-4">
              <div class="text-caption text-medium-emphasis">Datos insuficientes</div>

              <div class="text-h4 font-weight-bold text-warning">
                {{ resumenGeneral.insuficientes }}
              </div>
            </v-card>
          </v-col>
        </v-row>

        <!-- BUSCADOR Y SELECTOR -->
        <v-card rounded="lg" class="pa-4 mb-6">
          <div class="d-flex align-center ga-2 mb-3">
            <v-icon color="primary"> mdi-account-search </v-icon>

            <h3 class="text-subtitle-1 font-weight-bold">Consultar trabajador</h3>
          </div>

          <v-autocomplete
            :model-value="trabajadorSeleccionado"
            :items="opcionesTrabajadores"
            item-title="title"
            item-value="value"
            label="Buscar o seleccionar trabajador"
            placeholder="Escribe el nombre del trabajador..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="comfortable"
            clearable
            hide-details
            :loading="cargando"
            no-data-text="No se encontraron trabajadores"
            @update:model-value="cambiarTrabajador"
          />

          <div class="text-caption text-medium-emphasis mt-2">
            Puedes desplegar la lista o escribir un nombre para buscar.
          </div>
        </v-card>
      </template>

      <!-- ================================= -->
      <!-- ANÁLISIS INDIVIDUAL -->
      <!-- ================================= -->

      <template v-if="analisis">
        <v-divider class="my-5" />

        <div class="d-flex flex-wrap align-center justify-space-between mb-4 ga-3">
          <div>
            <h3 class="text-h6 font-weight-bold">
              {{ analisis.nombre || 'Mi análisis de asistencia' }}
            </h3>

            <p class="text-caption text-medium-emphasis">
              Periodo:

              {{ analisis.periodo?.fecha_inicio || '—' }}
              al
              {{ analisis.periodo?.fecha_fin || '—' }}
            </p>
          </div>

          <v-chip v-if="nombreClasificacion" color="primary" variant="tonal">
            {{ nombreClasificacion }}
          </v-chip>
        </div>

        <!-- DATOS INSUFICIENTES -->
        <v-alert
          v-if="!tieneDatos || !analisis.clasificado"
          type="info"
          variant="tonal"
          class="mb-5"
        >
          {{
            analisis.mensaje ||
            'Se necesitan más jornadas evaluadas para realizar la clasificación.'
          }}

          <div class="mt-2 text-caption">
            Jornadas evaluadas:

            {{ estadisticas.jornadas_evaluadas || 0 }}
            /
            {{ analisis.minimo_jornadas_evaluadas || 3 }}
          </div>
        </v-alert>

        <!-- GRÁFICOS -->
        <!-- <GraficoAsistencia v-if="tieneDatos" :estadisticas="estadisticas" /> -->
        <GraficoAsistencia
          v-if="analisis"
          :estadisticas="estadisticas"
          :clasificacion="clasificacion"
          :cluster="analisis.cluster"
          :periodo="analisis.periodo"
        />
      </template>

      <!-- MENSAJE PARA ADMINISTRADOR -->
      <v-alert
        v-else-if="esAdministrador && !trabajadorSeleccionado && !cargando"
        type="info"
        variant="tonal"
        class="mt-4"
      >
        Selecciona un trabajador para visualizar su análisis y sus gráficos.
      </v-alert>

      <!-- SIN TRABAJADORES -->
      <v-alert
        v-if="esAdministrador && !trabajadores.length && !cargando"
        type="warning"
        variant="tonal"
        class="mt-4"
      >
        No se encontraron trabajadores para analizar.
      </v-alert>
    </template>
  </section>
</template>
