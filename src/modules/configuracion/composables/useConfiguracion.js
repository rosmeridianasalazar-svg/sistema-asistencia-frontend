import { reactive, watch } from 'vue'
import { useAuthStore } from '@/modules/autenticacion/store/authStore'

const PREFS_DEFAULT = {
  rutaInicio: '/dashboard',
  sonidoNotificaciones: true,
}

const EMPRESA_DEFAULT = {
  nombreComercial: 'NEXOS Tiendas S.A.C.',
  ruc: '20447797144',
  sede: 'Juliaca, Puno - Perú',
  urlPaginaNexos: 'https://nexostiendas.experiencia.vip/',
  incluirCabeceraReportes: true,
}

export function useConfiguracion() {
  const authStore = useAuthStore()
  const userId = authStore.usuario?.id_usuario || 'invitado'

  const clavePrefs = `nexos_prefs_${userId}`
  const claveEmpresa = 'nexos_config_empresa'

  const prefsGuardadas = JSON.parse(localStorage.getItem(clavePrefs) || '{}')
  const empresaGuardada = JSON.parse(localStorage.getItem(claveEmpresa) || '{}')

  const preferencias = reactive({ ...PREFS_DEFAULT, ...prefsGuardadas })
  const empresa = reactive({ ...EMPRESA_DEFAULT, ...empresaGuardada })

  watch(
    preferencias,
    (nuevo) => {
      localStorage.setItem(clavePrefs, JSON.stringify(nuevo))
    },
    { deep: true },
  )

  function guardarEmpresa() {
    localStorage.setItem(claveEmpresa, JSON.stringify(empresa))
  }

  function restablecerPreferencias() {
    Object.assign(preferencias, PREFS_DEFAULT)
    localStorage.setItem(clavePrefs, JSON.stringify(preferencias))
  }

  return {
    preferencias,
    empresa,
    guardarEmpresa,
    restablecerPreferencias,
  }
}