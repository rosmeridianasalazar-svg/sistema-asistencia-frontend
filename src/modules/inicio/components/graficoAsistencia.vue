<script setup>
import { computed } from 'vue'

import { Bar, Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
} from 'chart.js'
import '../styles/inicio.css'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ArcElement)

const props = defineProps({
  estadisticas: {
    type: Object,
    required: true,
  },
  clasificacion: {
    type: String,
    default: 'DATOS_INSUFICIENTES',
  },
  cluster: {
    type: [Number, String],
    default: null,
  },
  periodo: {
    type: [Object, String],
    default: 'Últimos 30 días',
  },
})

const periodoFormateado = computed(() => {
  if (!props.periodo) return 'Últimos 30 días'
  if (typeof props.periodo === 'string') return props.periodo

  const { fecha_inicio, fecha_fin, dias } = props.periodo
  if (fecha_inicio && fecha_fin) {
    return `${fecha_inicio} al ${fecha_fin}${dias ? ` (${dias} días)` : ''}`
  }

  return 'Últimos 30 días'
})

const colores = {
  verde: '#16A34A',
  naranja: '#F59E0B',
  rojo: '#DC2626',
  azul: '#2563EB',
  gris: '#94A3B8',
}

const valor = (campo) => Number(props.estadisticas[campo] || 0)

const jornadasEvaluadas = computed(() => valor('jornadas_evaluadas'))

const totalDistribucion = computed(
  () =>
    valor('dias_puntuales') +
    valor('tardanzas') +
    valor('faltas_injustificadas') +
    valor('faltas_justificadas') +
    valor('jornadas_pendientes'),
)

const promedioTardanza = computed(() => Number(props.estadisticas.promedio_minutos_tardanza || 0))

const datosBarras = computed(() => ({
  labels: ['Asistencia', 'Tardanzas', 'Faltas injustificadas'],
  datasets: [
    {
      label: 'Porcentaje',
      data: [
        valor('porcentaje_asistencia'),
        valor('porcentaje_tardanzas'),
        valor('porcentaje_faltas'),
      ],
      backgroundColor: [colores.verde, colores.naranja, colores.rojo],
      borderRadius: 7,
      borderSkipped: false,
      maxBarThickness: 65,
    },
  ],
}))

const datosDona = computed(() => ({
  labels: ['Puntuales', 'Tardanzas', 'Faltas injustificadas', 'Faltas justificadas', 'Pendientes'],
  datasets: [
    {
      data: [
        valor('dias_puntuales'),
        valor('tardanzas'),
        valor('faltas_injustificadas'),
        valor('faltas_justificadas'),
        valor('jornadas_pendientes'),
      ],
      backgroundColor: [colores.verde, colores.naranja, colores.rojo, colores.azul, colores.gris],
      borderColor: '#FFFFFF',
      borderWidth: 2,
      hoverOffset: 8,
    },
  ],
}))

const opcionesBarras = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      callbacks: {
        label: (context) => `${context.parsed.y.toFixed(1)} %`,
      },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      max: 100,
      ticks: {
        callback: (valor) => `${valor}%`,
      },
      title: {
        display: true,
        text: 'Porcentaje (%)',
      },
    },
    x: {
      grid: {
        display: false,
      },
    },
  },
}

const opcionesDona = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '62%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        usePointStyle: true,
        padding: 18,
      },
    },
    tooltip: {
      callbacks: {
        label: (context) => {
          const cantidad = context.parsed
          const porcentaje =
            totalDistribucion.value > 0 ? (cantidad / totalDistribucion.value) * 100 : 0

          return `${context.label}: ${cantidad} (${porcentaje.toFixed(1)}%)`
        },
      },
    },
  },
}

const descripcionClasificacion = computed(() => {
  const descripciones = {
    Puntual: 'Presenta un comportamiento favorable de asistencia y puntualidad.',
    'Tardanza ocasional':
      'Registra algunas tardanzas, aunque mantiene una asistencia general regular.',
    'Tardanza frecuente': 'Presenta tardanzas recurrentes durante el periodo evaluado.',
    'Ausencias frecuentes': 'Registra una frecuencia elevada de faltas injustificadas.',
    DATOS_INSUFICIENTES:
      'Todavía no cuenta con suficientes jornadas evaluadas para obtener una clasificación confiable.',
  }

  return (
    descripciones[props.clasificacion] ||
    'Clasificación asignada por el modelo de inteligencia artificial.'
  )
})

const tieneDatos = computed(() => jornadasEvaluadas.value > 0)
</script>

<template>
  <v-container fluid class="pa-0">
    <!-- Clasificación del trabajador -->
    <v-card rounded="lg" class="pa-4 mb-4" elevation="1">
      <div class="d-flex flex-wrap justify-space-between align-center ga-3">
        <div>
          <div class="text-subtitle-1 font-weight-bold">Clasificación de asistencia</div>
          <div class="text-caption text-medium-emphasis">
            Resultado del análisis de las asistencias del trabajador
          </div>
        </div>

        <v-chip
          :color="
            clasificacion === 'Puntual'
              ? 'success'
              : clasificacion === 'Tardanza ocasional'
                ? 'warning'
                : clasificacion === 'Tardanza frecuente'
                  ? 'deep-orange'
                  : clasificacion === 'Ausencias frecuentes'
                    ? 'error'
                    : 'grey'
          "
          variant="tonal"
          size="large"
        >
          {{ clasificacion.replaceAll('_', ' ') }}
        </v-chip>
      </div>

      <p class="text-body-2 mt-3 mb-2">
        {{ descripcionClasificacion }}
      </p>

      <div class="d-flex flex-wrap ga-4 text-caption text-medium-emphasis">
        <span v-if="cluster !== null">
          Grupo K-Means: <strong>{{ cluster }}</strong>
        </span>
        <span
          >Periodo: <strong>{{ periodoFormateado }}</strong></span
        >
        <span>
          Jornadas evaluadas:
          <strong>{{ jornadasEvaluadas }}</strong>
        </span>
      </div>
    </v-card>

    <v-alert v-if="!tieneDatos" type="info" variant="tonal" rounded="lg">
      No existen jornadas suficientes para mostrar los indicadores de asistencia.
    </v-alert>

    <template v-else>
      <!-- Indicadores complementarios -->
      <v-row class="mb-2">
        <v-col cols="12" sm="6">
          <v-card rounded="lg" class="pa-3" variant="tonal">
            <div class="text-caption text-medium-emphasis">Promedio de minutos de tardanza</div>
            <div class="text-h5 font-weight-bold">{{ promedioTardanza.toFixed(1) }} min</div>
          </v-card>
        </v-col>

        <v-col cols="12" sm="6">
          <v-card rounded="lg" class="pa-3" variant="tonal">
            <div class="text-caption text-medium-emphasis">Total de jornadas registradas</div>
            <div class="text-h5 font-weight-bold">
              {{ totalDistribucion }}
            </div>
          </v-card>
        </v-col>
      </v-row>

      <!-- Gráficos -->
      <v-row>
        <v-col cols="12" md="6">
          <v-card rounded="lg" class="pa-4 h-100">
            <h4 class="font-weight-bold mb-1">Indicadores de asistencia</h4>
            <p class="text-caption text-medium-emphasis mb-4">
              Comparación porcentual de los resultados evaluados.
            </p>

            <div class="chart-container">
              <Bar :data="datosBarras" :options="opcionesBarras" />
            </div>
          </v-card>
        </v-col>

        <v-col cols="12" md="6">
          <v-card rounded="lg" class="pa-4 h-100">
            <h4 class="font-weight-bold mb-1">Distribución de jornadas</h4>
            <p class="text-caption text-medium-emphasis mb-4">
              Cantidad de jornadas según su resultado.
            </p>

            <div class="chart-container">
              <Doughnut :data="datosDona" :options="opcionesDona" />
            </div>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </v-container>
</template>
