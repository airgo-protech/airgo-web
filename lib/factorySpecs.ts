import tasakiSpecs from '@/data/tasaki-specs.json'
import daikinSpecs from '@/data/daikin-specs.json'

// Products whose technical specs are synced from the maker's catalogue on every
// deploy (prisma/seed.ts). Their tech fields are read-only in the admin; prices stay editable.
const synced = new Set([...Object.keys(tasakiSpecs), ...Object.keys(daikinSpecs)])
export const isFactorySynced = (slug: string) => synced.has(slug)
