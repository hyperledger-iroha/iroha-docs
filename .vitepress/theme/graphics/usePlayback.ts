import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

export interface Playback {
  /** True when the reader asked the system for less motion. */
  reducedMotion: Ref<boolean>
  playing: Ref<boolean>
  toggle: () => void
}

/**
 * Drive an animation from one frame loop that runs only while the figure is on screen, the tab is visible and the
 * reader has not paused it. Readers who prefer reduced motion start paused.
 */
export function usePlayback(root: Ref<HTMLElement | null>, onFrame: (deltaMs: number) => void): Playback {
  const reducedMotion = ref(false)
  const playing = ref(true)
  const visible = ref(false)
  let frame = 0
  let last = 0
  let observer: IntersectionObserver | undefined

  const tick = (now: number) => {
    // A long gap means the tab slept. Do not jump the animation forward.
    onFrame(Math.min(now - last, 64))
    last = now
    frame = requestAnimationFrame(tick)
  }

  const sync = () => {
    cancelAnimationFrame(frame)
    if (!playing.value || !visible.value || document.hidden) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  onMounted(() => {
    reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion.value) playing.value = false
    observer = new IntersectionObserver(([entry]) => (visible.value = entry.isIntersecting), { threshold: 0.2 })
    if (root.value) observer.observe(root.value)
    document.addEventListener('visibilitychange', sync)
  })

  onBeforeUnmount(() => {
    cancelAnimationFrame(frame)
    observer?.disconnect()
    document.removeEventListener('visibilitychange', sync)
  })

  watch([playing, visible], sync)

  return { reducedMotion, playing, toggle: () => (playing.value = !playing.value) }
}
