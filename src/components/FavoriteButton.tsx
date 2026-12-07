'use client'

import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth/AuthContext'
import { HeartIcon } from '@/components/icons'

export function FavoriteButton({ productId }: { productId: string }) {
  const router = useRouter()
  const { firebaseUser, favoriteIds, toggleFavorite } = useAuth()
  const isFavorite = favoriteIds.has(productId)

  function handleClick(e: React.MouseEvent) {
    e.preventDefault() // the card itself may sit inside a <Link>
    e.stopPropagation()
    if (!firebaseUser) {
      router.push('/cuenta/iniciar-sesion')
      return
    }
    toggleFavorite(productId)
  }

  return (
    <button
      onClick={handleClick}
      aria-label={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
      aria-pressed={isFavorite}
      className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-paper-raised/90 shadow-sm backdrop-blur transition hover:scale-105 ${
        isFavorite ? 'text-red-500' : 'text-ink-muted hover:text-red-500'
      }`}
    >
      <HeartIcon className="h-4.5 w-4.5" filled={isFavorite} />
    </button>
  )
}
