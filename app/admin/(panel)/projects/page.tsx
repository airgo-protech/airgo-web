import { redirect } from 'next/navigation'

// The portfolio is managed on the public page itself (✎ / + buttons for signed-in staff).
export default function ProjectsAdmin() {
  redirect('/projects')
}
