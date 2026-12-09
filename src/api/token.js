const TOKEN_KEY = 'sedap-cooker-token'
const PERSIST_KEY = 'persist:sedap-cooker'

export function getToken() {
  try {
    const direct = window.localStorage.getItem(TOKEN_KEY)
    if (direct) return direct

    const persisted = window.localStorage.getItem(PERSIST_KEY)
    if (!persisted) return null

    const parsed = JSON.parse(persisted)
    const auth = parsed?.auth ? JSON.parse(parsed.auth) : null
    return auth?.token || null
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token)
    else window.localStorage.removeItem(TOKEN_KEY)
  } catch {
    // localStorage mavjud bo'lmasa sessiya faqat xotirada ishlaydi.
  }
}

export function clearToken() {
  setToken(null)
}
