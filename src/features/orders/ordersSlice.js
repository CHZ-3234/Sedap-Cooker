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
  return error.response.data?.error || 'Amalni bajarishda xatolik yuz berdi.'
}

function mapOrder(order) {
  const rating = order.rating ?? null

  // Bahosi yuborilgan buyurtma backendda "completed" bo'ladi.
  // Cooker ichida uni "sent" deb ajratamiz: qayta baholash kerak emas.
  const status =
    order.status === 'pending'
      ? 'new'
      : order.status === 'preparing'
        ? 'cooking'
        : order.status === 'completed' && rating != null
          ? 'sent'
          : 'ready'

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    type: order.type || 'takeaway',
    table: order.table ?? null,
    customer: order.customerName || null,
    status,
    createdAt: order.orderedAt,
    dueAt: order.dueAt || null,
    startedAt: order.startedAt || (order.status === 'preparing' ? order.updatedAt : null),
    readyAt: order.readyAt || null,
    completedAt: order.completedAt || null,
    rating,
    note: order.note || '',
    items: (order.items || []).map((item) => ({
      name: item.name,
      quantity: Number(item.qty) || 1,
      emoji: item.emoji || EMOJI_BY_NAME[item.name] || '🍽',
      removedIngredients: Array.isArray(item.removedIngredients)
        ? item.removedIngredients
        : [],
      note: item.note || '',
    })),
  }
}

export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (_, { rejectWithValue, getState }) => {
    try {
      const { data } = await api.get('/orders')
      const orders = Array.isArray(data) ? data : data?.orders || data?.data || []
      const { branchId, id: cookerId } = getState().auth.user || {}

      return orders
        // json-server demo ma'lumotlari eski sanali bo'lgani uchun
        // "faqat bugun" filtri olib tashlandi.
        .filter((order) => order.status !== 'cancelled')
        .filter(
          (order) =>
            !branchId || String(order.branchId) === String(branchId),
        )
        // The cashier assigns a cook per order: show this cook's orders, plus any
        // that no cook could be assigned to, so none gets stuck.
        .filter((order) => order.cookerId == null || String(order.cookerId) === String(cookerId))
        .map(mapOrder)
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
      // json-server: /orders/:id/status yo'q, to'g'ridan-to'g'ri order patch qilinadi.
      const { data } = await api.patch(`/orders/${id}`, {
        status,
        updatedAt: new Date().toISOString(),
        ...(status === 'preparing' ? { startedAt: new Date().toISOString() } : {}),
        ...(status === 'ready' ? { readyAt: new Date().toISOString() } : {}),
      })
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
      const now = new Date().toISOString()

      // Bahoni yuborish: buyurtma "completed" ga o'tadi va
      // Monitor/Owner sotuv hisobotida ko'rinadi.
      const { data } = await api.patch(`/orders/${id}`, {
        rating,
        status: 'completed',
        completedAt: now,
        updatedAt: now,
      })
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
  items.filter(
    (order) => order.status === 'new' || order.status === 'cooking',
  ),
)

export const selectReadyOrders = createSelector([selectOrders], (items) =>
  items
    // Yuborilganlar ("sent") bu ro'yxatda qolmaydi.
    .filter((order) => order.status === 'ready')
    .sort((a, b) => new Date(b.readyAt) - new Date(a.readyAt)),
)

export const selectSentOrders = createSelector([selectOrders], (items) =>
  items
    .filter((order) => order.status === 'sent')
    .sort(
      (a, b) =>
        new Date(b.completedAt || b.readyAt || b.createdAt) -
        new Date(a.completedAt || a.readyAt || a.createdAt),
    ),
)

export const selectRatedCount = createSelector([selectOrders], (items) =>
  items.filter((order) => order.status === 'sent' && order.rating != null)
    .length,
)

export const selectAverageRating = createSelector([selectOrders], (items) => {
  const rated = items.filter(
    (order) => order.status === 'sent' && order.rating != null,
  )
  if (!rated.length) return 0

  const total = rated.reduce((sum, order) => sum + order.rating, 0)
  return total / rated.length
})
