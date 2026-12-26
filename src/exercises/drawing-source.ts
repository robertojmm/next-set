export const DRAWING_SOURCES = ['everkinetic', 'workout-guide', 'wger'] as const;

export type DrawingSource = (typeof DRAWING_SOURCES)[number];

export function getDrawingSource(image: string): DrawingSource {
  const [folder] = image.split('/');

  return DRAWING_SOURCES.find(source => source === folder) ?? 'wger';
}
