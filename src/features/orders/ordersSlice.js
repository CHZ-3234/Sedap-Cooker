import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'

const initialState = {
  items: [],
  status: 'idle',
  error: null,
}

const EMOJI_BY_NAME = {
  Osh: '🍛',
  "Lag'mon": '🍜',
  Manti: '🥟',
  Shashlik: '🍢',
  Somsa: '🫓',
  Burger: '🍔',
  Lavash: '🌯',
  'Fri kartoshka': '🍟',
  Fri: '🍟',
  'Coca-Cola 0.5L': '🥤',
  Cola: '🥤',
  "Ko'k choy": '🍵',
  Choy: '🍵',
  'Limon choy': '🍋',
  Sharbat: '🥤',
  Cheesecake: '🍰',
  Tiramisu: '🍮',
  Muzqaymoq: '🍨',
  Donar: '🥙',
  'Hot-dog': '🌭',
  'Lavash set': '🌯',
}

function mapError(error) {
  if (!error.response) {
    return "Serverga ulanib bo'lmadi. Server ishga tushirilganini tekshiring."
  }
  if (error.response.status === 401) {
    return 'Sessiya muddati tugagan. Tizimdan chiqib, qayta kiring.'
  }
  return error.response.data?.error || 'Amalni bajarishda xatolik yuz berdi.'
}

function isToday(value) {
  if (!value) return false
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return false
  const now = new Date()
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  )
}

function mapOrder(order) {
  const status =
    order.status === 'pending'
      ? 'new'
      : order.status === 'preparing'
        ? 'cooking'
        : 'ready'

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    type: order.type || 'takeaway',
    table: order.table ?? null,
    customer: order.customerName || null,
    status,
    createdAt: order.orderedAt,
    startedAt: order.status === 'preparing' ? order.updatedAt : null,
    readyAt: order.readyAt || null,
    rating: order.rating ?? null,
    note: order.note || '',
    items: (order.items || []).map((item) => ({
      name: item.name,
      quantity: Number(item.qty) || 1,
      emoji: item.emoji || EMOJI_BY_NAME[item.name] || '🍽',
    })),
  }
}

export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/orders')
      const orders = Array.isArray(data) ? data : data?.orders || data?.data || []

      return orders
        .filter((order) => order.status !== 'cancelled')
        .map(mapOrder)
        .filter((order) => isToday(order.createdAt))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    } catch (error) {
      return rejectWithValue(mapError(error))
    }
  },
)

export const updateOrderStatus = createAsyncThunk(
  'orders/updateOrderStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/orders/${id}/status`, { status })
      return mapOrder(data)
    } catch (error) {
      return rejectWithValue(mapError(error))
    }
  },
)

export const rateOrder = createAsyncThunk(
  'orders/rateOrder',
  async ({ id, rating }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/orders/${id}/rate`, { rating })
      return mapOrder(data)
    } catch (error) {
      return rejectWithValue(mapError(error))
    }
  },
)

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || "Buyurtmalarni olib bo'lmadi"
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const idx = state.items.findIndex(
          (item) => item.id === action.payload.id,
        )
        if (idx !== -1) state.items[idx] = action.payload
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.error = action.payload
      })
      .addCase(rateOrder.fulfilled, (state, action) => {
        const idx = state.items.findIndex(
          (item) => item.id === action.payload.id,
        )
        if (idx !== -1) state.items[idx] = action.payload
      })
      .addCase(rateOrder.rejected, (state, action) => {
        state.error = action.payload
      })
  },
})

export default ordersSlice.reducer

export const selectOrders = (state) => state.orders.items

export const selectNewOrders = createSelector([selectOrders], (items) =>
  items.filter((order) => order.status === 'new'),
)

export const selectCookingOrders = createSelector([selectOrders], (items) =>
  items.filter((order) => order.status === 'cooking'),
)

export const selectActiveOrders = createSelector([selectOrders], (items) =>
  items.filter((order) => order.status !== 'ready'),
)

export const selectReadyOrders = createSelector([selectOrders], (items) =>
  items
    .filter((order) => order.status === 'ready')
    .sort((a, b) => new Date(b.readyAt) - new Date(a.readyAt)),
)

export const selectRatedCount = createSelector([selectOrders], (items) =>
  items.filter(
    (order) => order.status === 'ready' && order.rating != null,
  ).length,
)

export const selectAverageRating = createSelector([selectOrders], (items) => {
  const rated = items.filter(
    (order) => order.status === 'ready' && order.rating != null,
  )
  if (!rated.length) return 0

  const total = rated.reduce((sum, order) => sum + order.rating, 0)
  return total / rated.length
})
