import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'
import { clearToken, setToken } from '@/api/token'

const initialState = {
  user: null,
  token: null,
  status: 'idle',
  error: null,
}

function mapLoginError(error) {
  if (!error.response) {
    return "Serverga ulanib bo'lmadi. Server ishga tushirilganini tekshiring."
  }
  return error.response.data?.error || "Kirishda xatolik yuz berdi. Qayta urinib ko'ring."
}

export const loginCook = createAsyncThunk(
  'auth/loginCook',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      // json-server: faqat oddiy REST. /auth/login yo'q.
      const normalizedEmail = email.trim().toLowerCase()
      const { data } = await api.get('/workers', {
        params: { email: normalizedEmail, password },
      })

      const worker = Array.isArray(data) ? data[0] : null

      if (!worker) {
        return rejectWithValue("Email yoki parol noto'g'ri")
      }

      // db.json da rol "cooker" deb yozilgan, eski kod "cook" kutardi.
      if (!['cook', 'cooker'].includes(worker.role)) {
        return rejectWithValue(
          "Bu panel faqat oshpazlar uchun. Iltimos, o'z panelingizdan foydalaning.",
        )
      }

      if (worker.status !== 'active') {
        return rejectWithValue(
          'Hisobingiz faol emas. Administratorga murojaat qiling.',
        )
      }

      let branch = null
      if (worker.branchId) {
        try {
          const response = await api.get(`/branches/${worker.branchId}`)
          branch = response.data
        } catch {
          branch = null
        }
      }

      // Parol hech qachon Redux/localStorage'ga saqlanmaydi.
      // Same for the face numbers: they are only read when the face is checked.
      const { password: _password, faceDescriptor: _face, ...safeWorker } = worker

      // json-server token bermaydi: faqat lokal sessiya uchun yordamchi token.
      const token = `cooker-local-${worker.id}`
      setToken(token)

      return {
        user: { ...safeWorker, branch },
        token,
      }
    } catch (error) {
      return rejectWithValue(mapLoginError(error))
    }
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: () => {
      clearToken()
      return initialState
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginCook.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginCook.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.error = null
      })
      .addCase(loginCook.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Kirishda xatolik yuz berdi'
      })
  },
})

export const { logout, clearError } = authSlice.actions
export default authSlice.reducer

export const selectAuth = (state) => state.auth
export const selectUser = (state) => state.auth.user
// A session saved by an older version has no worker id: treat it as logged out.
export const selectIsAuthenticated = (state) => Boolean(state.auth.user?.id)
