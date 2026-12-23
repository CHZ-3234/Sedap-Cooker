import { combineReducers, configureStore } from '@reduxjs/toolkit'
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  createTransform,
  persistReducer,
  persistStore,
} from 'redux-persist'
import authReducer from '@/features/auth/authSlice'
import ordersReducer from '@/features/orders/ordersSlice'
import shiftReducer from '@/features/shift/shiftSlice'

const storage = {
  getItem: (key) => Promise.resolve(window.localStorage.getItem(key)),
  setItem: (key, value) =>
    Promise.resolve(window.localStorage.setItem(key, value)),
  removeItem: (key) => Promise.resolve(window.localStorage.removeItem(key)),
}

const authTransform = createTransform(
  (inboundState) => {
    const user = inboundState.user
      ? (({ password: _password, ...rest }) => rest)(inboundState.user)
      : null
    return {
      user,
      token: inboundState.token,
    }
  },
  (outboundState) => ({
    ...outboundState,
    status: 'idle',
    error: null,
  }),
  { whitelist: ['auth'] },
)

const rootReducer = combineReducers({
  auth: authReducer,
  orders: ordersReducer,
  shift: shiftReducer,
})

const persistConfig = {
  key: 'sedap-cooker',
  version: 4,
  storage,
  whitelist: ['auth', 'shift'],
  transforms: [authTransform],
}

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
})

export const persistor = persistStore(store)
