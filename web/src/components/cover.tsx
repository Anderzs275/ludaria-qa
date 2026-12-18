import Image from 'next/image'
import type { Media } from '@/payload-types'

type Props = {
  cover: number | Media | null | undefined
  /** Título del contenido: da las iniciales cuando no hay imagen. */
  title: string
  sizes: string
  /** Usa el texto alternativo de la imagen. Sin esto es decorativa (el título ya está al lado). */
  described?: boolean
  preload?: boolean
  className?: string
}

/** Portada que llena su contenedor (que debe ser `relative`); sin imagen muestra las iniciales. */
export function Cover({ cover, title, sizes, described, preload, className = '' }: Props) {
  const media = typeof cover === 'object' ? cover : null
  if (!media?.url) {
    return (
      <span aria-hidden className="absolute inset-0 flex items-center justify-center bg-raised font-display text-5xl text-faint">
        {title.slice(0, 2).toUpperCase()}
      </span>
    )
  }
  return (
    <Image
      // Payload devuelve la URL absoluta; next/image solo optimiza rutas locales (localPatterns)
      src={new URL(media.url, 'http://localhost').pathname}
      alt={described ? media.alt : ''}
      fill
      sizes={sizes}
      preload={preload}
      className={`object-cover ${className}`}
    />
  )
}
