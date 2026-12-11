'use client'

export function LogoutButton() {
  return (
    <button
      type="button"
      className="btn btn-secondary"
      data-testid="logout"
      onClick={async () => {
        await fetch('/api/users/logout', { method: 'POST', credentials: 'include' })
        window.location.assign('/')
      }}
    >
      Cerrar sesión
    </button>
  )
}
