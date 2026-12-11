import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl space-y-4 py-16 text-center" data-testid="not-found">
      <p className="font-mono text-cyan">ERROR 404</p>
      <h1 className="text-5xl">Esta ruta no existe</h1>
      <p className="text-muted">La página que buscas no existe o todavía no está publicada.</p>
      <Link href="/" className="btn btn-primary">Volver a la portada</Link>
    </div>
  )
}
