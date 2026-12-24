// Compressor warranty in years, by brand slug and model. A model not listed shows no badge.
const YEARS: Record<string, Record<number, string[]>> = {
  daikin: { 5: ['FTKZ-YV2S5', 'FTKM-YV2S', 'FTKF-YV2S', 'FTKQ-YV2S', 'FTKB-ZV2S', 'FTM-PV2S', 'FAVF-XV2S'] },
  tasaki: {
    5: ['FWCE-AF2M', 'FWCE-I-AF1M', 'FUNE-AF2', 'FUNE-BI-AF2', 'FUNE-I-AF2', 'FCHE-AF1M', 'FCAE-AF2', 'FCAE-I-AF2', 'FCME-I-AF1M', 'FSCE-AF1', 'FSCE-I-AF1', 'FIDE-AF2', 'FIDE-I-AF2', 'FFSE-AF2', 'FFSE-I-AF2'],
    10: ['FWEE-I-AF1M'],
  },
}

export function compressorYears(brandSlug: string, model: string): number | undefined {
  const hit = Object.entries(YEARS[brandSlug] ?? {}).find(([, models]) => models.includes(model))
  return hit && Number(hit[0])
}
