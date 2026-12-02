<script setup>
import { ref } from 'vue'
import { descargarCSV } from '@/utils/exportarArchivos'
import api from '@/services/api'
import endpoints from '@/services/endpoints'

const props = defineProps({
  empresa: { type: Object, required: true },
})

const emit = defineEmits(['guardar', 'notificar'])
const exportando = ref(false)

const matrizRoles = [
  {
    rol: 'Administrador',
    color: 'purple',
    acceso: 'Control total: usuarios, huellas, horarios, asistencias, anuncios y configuración.',
  },
  {
    rol: 'Empleado',
    color: 'indigo',
    acceso: 'Consulta de su horario semanal, historial propio de asistencias y notificaciones.',
  },
  {
    rol: 'Practicante',
    color: 'teal',
    acceso: 'Consulta de turnos asignados, historial de horas acumuladas y bandeja de avisos.',
  },
]

function guardarCambios() {
  emit('guardar')
  emit('notificar', 'Configuración de empresa guardada correctamente.')
}

async function exportarRespaldoUsuarios() {
  exportando.value = true
  try {
    const res = await api.get(endpoints.usuarios.listar)
    const lista = res.data || []
    const filas = lista.map((u) => ({
      nombre: [u.nombre, u.apellido_paterno, u.apellido_materno].filter(Boolean).join(' '),
      dni: u.dni || '',
      correo: u.correo || '',
      rol: u.id_rol?.nombre || u.rol || '',
      estado: u.estado ? 'Activo' : 'Inactivo',
    }))

    descargarCSV(
      `respaldo_usuarios_nexos_${new Date().toISOString().slice(0, 10)}`,
      [
        { titulo: 'Colaborador', campo: 'nombre' },
        { titulo: 'DNI', campo: 'dni' },
        { titulo: 'Correo', campo: 'correo' },
        { titulo: 'Rol', campo: 'rol' },
        { titulo: 'Estado', campo: 'estado' },
      ],
      filas,
    )
    emit('notificar', 'Respaldo CSV de usuarios descargado.')
  } catch {
    emit('notificar', 'No se pudo generar el respaldo en este momento.')
  } finally {
    exportando.value = false
  }
}
</script>

<template>
  <v-row>
    <!-- Identidad de la empresa -->
    <v-col cols="12" md="6">
      <v-card rounded="lg" border elevation="0" class="pa-4 pa-sm-5 bg-white h-100">
        <div class="d-flex align-center ga-3 mb-4">
          <v-avatar color="orange-lighten-5" rounded="lg" size="40" class="flex-shrink-0">
            <v-icon icon="mdi-store-outline" color="#F2690D" size="22" />
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold text-grey-darken-4">
              Datos de la empresa
            </div>
            <div class="text-caption text-grey-darken-1">
              Información institucional y enlace externo oficial
            </div>
          </div>
        </div>

        <v-text-field
          v-model="empresa.nombreComercial"
          label="Razón social / Nombre comercial"
          variant="outlined"
          density="compact"
          color="orange-darken-2"
          class="mb-3"
        />

        <v-row density="compact" class="mb-2">
          <v-col cols="12" sm="5">
            <v-text-field
              v-model="empresa.ruc"
              label="RUC"
              variant="outlined"
              density="compact"
              color="orange-darken-2"
            />
          </v-col>
          <v-col cols="12" sm="7">
            <v-text-field
              v-model="empresa.sede"
              label="Sede / Ubicación"
              variant="outlined"
              density="compact"
              color="orange-darken-2"
            />
          </v-col>
        </v-row>

        <v-text-field
          v-model="empresa.urlPaginaNexos"
          label="URL de Página Nexos (Enlace externo)"
          prepend-inner-icon="mdi-web"
          variant="outlined"
          density="compact"
          color="orange-darken-2"
          hide-details
        />
      </v-card>
    </v-col>

    <!-- Reportes y respaldo -->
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
              <v-icon icon="mdi-file-document-check-outline" color="#F2690D" size="22" />
            </v-avatar>
            <div>
              <div class="text-subtitle-1 font-weight-bold text-grey-darken-4">
                Reportes y respaldo
              </div>
              <div class="text-caption text-grey-darken-1">
                Opciones de exportación y copia de seguridad del personal
              </div>
            </div>
          </div>

          <div class="d-flex justify-space-between align-center ga-2 py-2 border-b mb-4">
            <div class="flex-grow-1" style="min-width: 0">
              <div class="text-body-2 font-weight-bold text-grey-darken-4">
                Encabezado institucional en reportes
              </div>
              <div class="text-caption text-grey-darken-1">
                Incluir Razón social, RUC y Sede al exportar documentos
              </div>
            </div>
            <v-switch
              v-model="empresa.incluirCabeceraReportes"
              color="#F2690D"
              density="compact"
              hide-details
              inset
              class="flex-shrink-0"
            />
          </div>

          <div class="bg-grey-lighten-5 border rounded-lg pa-3 d-flex flex-column flex-sm-row justify-space-between align-sm-center ga-2">
            <div>
              <div class="text-caption font-weight-bold text-grey-darken-4">
                Respaldo maestro de colaboradores
              </div>
              <div class="text-caption text-grey-darken-1">
                Descarga la lista actual de usuarios en formato CSV
              </div>
            </div>
            <v-btn
              variant="outlined"
              color="grey-darken-3"
              size="small"
              prepend-icon="mdi-database-export-outline"
              rounded="lg"
              class="text-none font-weight-bold align-self-start align-self-sm-center flex-shrink-0"
              :loading="exportando"
              @click="exportarRespaldoUsuarios"
            >
              Exportar CSV
            </v-btn>
          </div>
        </div>

        <div class="d-flex justify-end mt-5 pt-3 border-t">
          <v-btn
            color="#F2690D"
            variant="flat"
            prepend-icon="mdi-content-save-outline"
            rounded="lg"
            class="text-white font-weight-bold text-none px-5"
            @click="guardarCambios"
          >
            Guardar configuración
          </v-btn>
        </div>
      </v-card>
    </v-col>

    <!-- Roles del sistema -->
    <v-col cols="12">
      <v-card rounded="lg" border elevation="0" class="pa-4 pa-sm-5 bg-white">
        <div class="d-flex align-center ga-3 mb-4">
          <v-avatar color="orange-lighten-5" rounded="lg" size="40" class="flex-shrink-0">
            <v-icon icon="mdi-shield-account-outline" color="#F2690D" size="22" />
          </v-avatar>
          <div>
            <div class="text-subtitle-1 font-weight-bold text-grey-darken-4">
              Roles y permisos del sistema
            </div>
            <div class="text-caption text-grey-darken-1">
              Alcance operativo asignado a cada perfil en NEXOS
            </div>
          </div>
        </div>

        <v-row density="compact">
          <v-col v-for="r in matrizRoles" :key="r.rol" cols="12" md="4">
            <div class="pa-3 rounded-lg bg-grey-lighten-5 border h-100">
              <v-chip size="small" :color="r.color" variant="tonal" class="font-weight-bold mb-2">
                {{ r.rol }}
              </v-chip>
              <div class="text-caption text-grey-darken-2" style="line-height: 1.45">
                {{ r.acceso }}
              </div>
            </div>
          </v-col>
        </v-row>
      </v-card>
    </v-col>
  </v-row>
</template>