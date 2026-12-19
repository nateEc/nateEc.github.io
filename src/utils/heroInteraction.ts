// The copy and inspector dissolve at different times during the cinema handoff.
export function heroInteraction(progress: number, hasFocus: boolean) {
  const exit = hasFocus ? 0 : Math.max(0, Math.min(1, progress))
  const opacity = Math.max(0, 1 - exit * 2.2)
  const traceOpacity = Math.max(0, 1 - exit * 1.7)
  return { exit, opacity, traceOpacity, inert: opacity <= .01, traceInert: traceOpacity <= .01 }
}
