import Link from 'next/link'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { btuRange } from '@/lib/catalog'
import { toggleHidden } from './actions'

export const metadata = { title: 'สินค้า & ราคา' }

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin()
  const sp = await searchParams
  const products = await prisma.product.findMany({
    orderBy: [{ brand: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
    include: { brand: true, type: true, specs: { select: { priceInstalled: true } } },
  })
  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-heading">สินค้า & ราคา</h1>
          <p className="text-sm text-muted">{products.length} รุ่น · ราคาพร้อมติดตั้งที่กรอกจะแสดงบนหน้าเว็บ ราคาส่งเห็นเฉพาะในระบบหลังบ้าน</p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary !py-2 text-sm">+ เพิ่มสินค้า (ทุกแบรนด์)</Link>
      </div>
      {sp.saved && <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-700">บันทึกแล้ว หน้าเว็บอัปเดตเรียบร้อย</p>}
      <div className="mt-6 overflow-x-auto rounded-2xl border border-rule bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-surface text-left text-muted"><tr><th className="p-3">รุ่น</th><th className="p-3">ประเภท</th><th className="p-3">ขนาด</th><th className="p-3">ราคา</th><th className="p-3">แสดงบนเว็บ</th><th className="p-3" /></tr></thead>
          <tbody>
            {products.map((p) => {
              const priced = p.specs.filter((s) => s.priceInstalled).length
              return (
                <tr key={p.id} className={`border-t border-rule ${p.hidden ? 'opacity-50' : ''}`}>
                  <td className="p-3"><p className="font-semibold text-heading">{p.model}</p><p className="text-xs text-muted">{p.brand.name}</p></td>
                  <td className="p-3">{p.type.nameEn}</td>
                  <td className="p-3">{btuRange(p.btu)}</td>
                  <td className="p-3">{priced ? <span className="text-emerald-700">{priced}/{p.specs.length} ขนาด</span> : <span className="text-muted">ยังไม่ใส่</span>}</td>
                  <td className="p-3"><form action={toggleHidden.bind(null, p.id)}><button className={`rounded-full px-3 py-1 text-xs font-semibold ${p.hidden ? 'bg-gray-200 text-gray-700' : 'bg-emerald-100 text-emerald-800'}`}>{p.hidden ? 'ซ่อนอยู่' : 'แสดง'}</button></form></td>
                  <td className="p-3 text-right"><Link href={`/admin/products/${p.id}`} className="rounded-lg border border-rule px-3 py-1.5 hover:border-brand hover:text-brand">แก้ไข</Link></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
