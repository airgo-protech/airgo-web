import { redirect } from 'next/navigation'

// Products and prices are managed on the public pages (✎ on every product for ADMIN).
export default function ProductsAdmin() {
  redirect('/products')
}
