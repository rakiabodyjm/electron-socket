import AppContext from '@renderer/context'
import { API_URL } from '@renderer/vars'
import { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router'

export default function RegisterPage(): React.JSX.Element {
  const [username, setUsername] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [confirmPassword, setConfirmPassword] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  const { setUser } = useContext(AppContext)

  const handleRegister = async (
    e: React.MouseEvent<HTMLButtonElement> | React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault()

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    await fetch(`${API_URL}/user`, {
      method: 'POST',
      body: JSON.stringify({ username, password, confirm_password: confirmPassword })
    })
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) {
          throw new Error(
            Array.isArray(data?.message)
              ? data?.message?.[0]
              : data?.message || 'Registration failed'
          )
        }
        return data
      })
      .then((res) => {
        // auth call
        return fetch(`${API_URL}/user/auth`, {
          method: 'POST',
          body: JSON.stringify({ username: res.username, password })
        })
      })
      .then((res) => {
        if (!res.ok) {
          throw new Error('Login after registration failed')
        }
        return res.text()
      })
      .then((res) => {
        window.localStorage.setItem('_at', res)

        return fetch(`${API_URL}/user/profile`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${res}`
          }
        })
          .then((res) => res.json())
          .then((res) => setUser(res))
          .then(() => navigate('/'))
      })
      .catch((err) => {
        setError(err.message)
      })
      .finally(() => setLoading(false))
  }

  return (
    <div className="w-full flex justify-center h-full items-center bg-gradient-to-br from-slate-900 via-stone-900 to-slate-800">
      <div className="p-8 bg-white/5 backdrop-blur-md rounded-2xl w-full max-w-md mx-auto border border-white/10 shadow-2xl">
        <form onSubmit={handleRegister} className="flex flex-col gap-8">
          {/* Title */}
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white mb-2">Register</h1>
            <p className="text-gray-400 text-sm">Create your account to get started.</p>
          </div>

          {/* Form */}
          <div className="flex flex-col gap-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Username"
                className="w-full p-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200 backdrop-blur-sm"
                value={username}
                onChange={(e) => {
                  setError(null)
                  return setUsername(e.target.value)
                }}
              />
            </div>

            <div className="relative">
              <input
                type="password"
                placeholder="Password"
                className="w-full p-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200 backdrop-blur-sm"
                value={password}
                onChange={(e) => {
                  setError(null)
                  setPassword(e.target.value)
                }}
              />
            </div>

            <div className="relative">
              <input
                type="password"
                placeholder="Confirm Password"
                className="w-full p-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-200 backdrop-blur-sm"
                value={confirmPassword}
                onChange={(e) => {
                  setError(null)
                  setConfirmPassword(e.target.value)
                }}
              />
            </div>
          </div>
          <Link
            to="/login"
            className="text-sm text-gray-400 hover:text-white transition-colors text-center group"
          >
            Already have an account?{' '}
            <span className="text-blue-500 group-hover:text-blue-300 transition-colors">Login</span>
            {error && (
              <p className="text-red-500 text-sm text-center absolute left-1/2 transform -translate-x-1/2 ">
                <span className="inline-block">{error}</span>
              </p>
            )}
          </Link>
          {/* Register Button */}
          <button
            onClick={handleRegister}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-4 rounded-xl font-semibold transition-all duration-200 transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg"
            disabled={loading}
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Creating account...
              </div>
            ) : (
              'Create Account'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
