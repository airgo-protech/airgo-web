import { notFound } from 'next/navigation'

// Any unknown URL lands here (proxy maps Thai URLs into /th/...), so the
// localized not-found page renders inside the site layout.
export default function CatchAll() {
  notFound()
}
