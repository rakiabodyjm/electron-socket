const GuardedRoute = ({ children }: { children: React.ReactNode }): React.JSX.Element | null => {
  const token = window.localStorage.getItem('_at')
  if (!token) {
    window.location.href = '/login'
    return null
  }

  return <>{children}</>
}

export default GuardedRoute
