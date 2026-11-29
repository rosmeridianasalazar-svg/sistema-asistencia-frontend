export function reproducirSonidoNotificacion() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    if (ctx.state === 'suspended') {
      ctx.resume()
    }

    const ahora = ctx.currentTime

    // Acorde armónico de dos notas suaves (Mi5 -> Si5) estilo notificación moderna
    const notas = [
      { freq: 659.25, inicio: 0, duracion: 0.45, vol: 0.08 },
      { freq: 987.77, inicio: 0.11, duracion: 0.55, vol: 0.07 },
    ]

    notas.forEach(({ freq, inicio, duracion, vol }) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, ahora + inicio)

      // Ataque suave (evita el "clic" seco) y desvanecimiento natural
      gain.gain.setValueAtTime(0.0001, ahora + inicio)
      gain.gain.linearRampToValueAtTime(vol, ahora + inicio + 0.025)
      gain.gain.exponentialRampToValueAtTime(0.0001, ahora + inicio + duracion)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(ahora + inicio)
      osc.stop(ahora + inicio + duracion)
    })
  } catch {
    // Ignora bloqueo de audio antes de la primera interacción
  }
}