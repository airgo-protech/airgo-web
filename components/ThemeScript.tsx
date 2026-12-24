'use client'

// Runs while the HTML is parsed, before first paint, so a stored dark/light choice never flashes.
const themeScript = `try{var t=localStorage.getItem('airgo-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`

// Switching language re-renders the root layout in the browser, where React never runs
// <script> tags and warns about them. There it is rendered as inert text/plain instead,
// and ThemeSync re-applies the theme. See next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md
export function ThemeScript() {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeScript }}
    />
  )
}
