import React from 'react'
import Link from 'next/link'
import { Barlow, Barlow_Condensed, JetBrains_Mono } from 'next/font/google'
import { currentUser } from '@/lib/payload'
import './styles.css'

const barlow = Barlow({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-barlow' })
const condensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-barlow-condensed',
})
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-jetbrains' })

export const metadata = {
  title: { default: 'Ludaria · Guías 100%, trofeos y noticias', template: '%s · Ludaria' },
  description: 'Guías paso a paso del 100%, trofeos, perdibles y noticias de videojuegos en español.',
  // El sitio ya es oscuro: evita que la extensión Dark Reader lo recoloree
  other: { 'darkreader-lock': 'true' },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser()
  return (
    // Las extensiones del navegador añaden atributos a <html> antes de que React hidrate
    <html lang="es" className={`${barlow.variable} ${condensed.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-canvas text-[15px] leading-[23px]">
        <header className="sticky top-0 z-50 border-b border-line bg-canvas/95 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-6 px-4 md:px-8 lg:px-12">
            <Link href="/" className="font-display text-2xl font-bold uppercase tracking-wider hover:text-cyan">
              Ludaria
            </Link>
            <nav className="hidden items-center gap-4 md:flex">
              <Link href="/#guias" className="kicker !text-muted hover:!text-ink">Guías</Link>
              <Link href="/#noticias" className="kicker !text-muted hover:!text-ink">Noticias</Link>
            </nav>
            <form action="/buscar" method="get" role="search" className="ml-auto flex max-w-md flex-1">
              <label htmlFor="q" className="sr-only">Buscar</label>
              <input
                id="q"
                name="q"
                type="search"
                placeholder="Buscar guías, juegos, noticias…"
                className="input !py-1.5"
                data-testid="search-input"
              />
            </form>
            {user ? (
              <Link href="/perfil" className="btn btn-secondary !rounded-full" data-testid="nav-profile">
                {user.username}
              </Link>
            ) : (
              <Link href="/login" className="btn btn-primary !rounded-full" data-testid="nav-login">
                Unirse
              </Link>
            )}
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] px-4 py-8 md:px-8 lg:px-12">{children}</main>
        <footer className="mt-16 border-t border-line">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-8 text-[13px] text-muted md:flex-row md:justify-between md:px-8 lg:px-12">
            <p>
              <span className="font-display font-bold uppercase text-ink">Ludaria</span> · Red editorial de guías
              del 100%, trofeos y noticias.
            </p>
            <p className="font-mono">© 2026 Ludaria · Proyecto Final QA</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
