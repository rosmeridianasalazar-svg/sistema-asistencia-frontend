<script setup>
import { ref } from 'vue'
import horarioService from '../services/horarioService'
import TurnoFormCard from './TurnoFormCard.vue'

defineProps({
  turnos: { type: Array, default: () => [] },
})

const emit = defineEmits(['actualizado', 'notificar'])

const turnoEditar = ref(null)
const turnoEliminar = ref(null)
const eliminando = ref(false)

function alGuardar() {
  turnoEditar.value = null
  emit('actualizado')
}

async function confirmarEliminacion() {
  if (!turnoEliminar.value) return
  eliminando.value = true
  try {
    const id = turnoEliminar.value.id_horario
    await horarioService.eliminarTurno(id)
    if (turnoEditar.value?.id_horario === id) turnoEditar.value = null
    turnoEliminar.value = null
    emit('notificar', { texto: 'Turno eliminado correctamente.', color: 'success' })
    emit('actualizado')
  } catch (err) {
    emit('notificar', {
      texto: err.response?.data?.detail || 'No se pudo eliminar el turno.',
      color: 'error',
    })
  } finally {
    eliminando.value = false
  }
}
</script>

<template>
  <v-row>
    <v-col cols="12" md="4">
      <TurnoFormCard
        :turno-editar="turnoEditar"
        @guardado="alGuardar"
        @cancelar="turnoEditar = null"
        @notificar="emit('notificar', $event)"
      />
    </v-col>

    <v-col cols="12" md="8">
      <v-card rounded="lg" elevation="0" border class="bg-white overflow-hidden">
        <v-table density="comfortable">
          <thead>
            <tr class="bg-grey-lighten-4 text-caption font-weight-bold">
              <th>NOMBRE DEL TURNO</th>
              <th>ENTRADA</th>
              <th>SALIDA</th>
              <th>TOLERANCIA</th>
              <th class="text-right">ACCIÓN</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!turnos.length">
              <td colspan="5" class="text-center py-6 text-caption text-grey">
                Aún no hay turnos registrados. Crea el primero a la izquierda.
              </td>
            </tr>

            <tr
              v-for="t in turnos"
              :key="t.id_horario"
              :class="{ 'bg-orange-lighten-5': turnoEditar?.id_horario === t.id_horario }"
            >
              <td class="text-body-2 font-weight-medium">
                <div class="d-flex align-center ga-2">
                  <span>{{ t.nombre }}</span>
                  <v-chip v-if="t.tiene_asignaciones" size="x-small" color="grey-darken-1" variant="tonal">
                    En uso
                  </v-chip>
                </div>
              </td>
              <td class="text-body-2">{{ t.hora_entrada?.slice(0, 5) }}</td>
              <td class="text-body-2">{{ t.hora_salida?.slice(0, 5) }}</td>
              <td class="text-caption">{{ t.tolerancia_min }} min</td>
              <td class="text-right">
                <div
                  class="d-inline-flex align-center ga-1"
                  :title="t.tiene_asignaciones ? 'Bloqueado: tiene colaboradores asignados' : ''"
                >
                  <v-btn
                    icon="mdi-pencil-outline"
                    size="small"
                    variant="text"
                    color="#F2690D"
                    :disabled="t.tiene_asignaciones"
                    @click="turnoEditar = t"
                  />
                  <v-btn
                    icon="mdi-delete-outline"
                    size="small"
                    variant="text"
                    color="error"
                    :disabled="t.tiene_asignaciones"
                    @click="turnoEliminar = t"
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>
    </v-col>
  </v-row>

  <!-- Confirmación de eliminación -->
  <v-dialog
    :model-value="Boolean(turnoEliminar)"
    max-width="400"
    :persistent="eliminando"
    @update:model-value="!$event && (turnoEliminar = null)"
  >
    <v-card rounded="lg" class="pa-5">
      <div class="d-flex align-center ga-3 mb-3">
        <v-avatar color="red-lighten-5" size="42">
          <v-icon icon="mdi-clock-remove-outline" color="error" size="22" />
        </v-avatar>
        <div>
          <div class="text-subtitle-1 font-weight-bold text-grey-darken-4">Eliminar turno</div>
          <div class="text-caption text-grey-darken-1">Esta acción no se puede deshacer</div>
        </div>
      </div>

      <p class="text-body-2 text-grey-darken-3 mb-4">
        ¿Estás seguro de eliminar el turno
        <strong>"{{ turnoEliminar?.nombre }}"</strong>
        ({{ turnoEliminar?.hora_entrada?.slice(0, 5) }} - {{ turnoEliminar?.hora_salida?.slice(0, 5) }})?
      </p>

      <div class="d-flex justify-end ga-2">
        <v-btn
          variant="text"
          color="grey-darken-1"
          class="text-none"
          :disabled="eliminando"
          @click="turnoEliminar = null"
        >
          Cancelar
        </v-btn>
        <v-btn
          color="error"
          variant="flat"
          class="text-white font-weight-bold text-none"
          :loading="eliminando"
          @click="confirmarEliminacion"
        >
          Sí, eliminar
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>