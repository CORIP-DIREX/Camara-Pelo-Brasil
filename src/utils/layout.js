// Mantém as distâncias calculadas em JavaScript na escala dos estilos em rem.
export function scaledPixels(value) {
  return value/16*parseFloat(getComputedStyle(document.documentElement).fontSize);
}
