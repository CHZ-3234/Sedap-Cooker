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

  const message = String(error.response.data?.error || '')
  if (message.toLowerCase().includes('invalid credentials')) {
    return "Email yoki parol noto'g'ri"
  }
  if (message.toLowerCase().includes('not active')) {
    return 'Hisobingiz faol emas. Administratorga murojaat qiling.'
  }
  return "Kirishda xatolik yuz berdi. Qayta urinib ko'ring."
}

export const loginCook = createAsyncThunk(
  'auth/loginCook',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password,
      })

      const worker = data?.user

      if (!worker) {
        return rejectWithValue("Email yoki parol noto'g'ri")
      }

      if (worker.role !== 'cook') {
        api
          .post(
            '/auth/logout',
            {},
            { headers: { Authorization: `Bearer ${data.token}` } },
          )
          .catch(() => {})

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
          const response = await api.get(`/branches/${worker.branchId}`, {
            headers: { Authorization: `Bearer ${data.token}` },
          })
          branch = response.data
        } catch {
          branch = null
        }
      }

      setToken(data.token)

      return {
        user: { ...worker, branch },
        token: data.token,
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
export const selectIsAuthenticated = (state) => Boolean(state.auth.user)
