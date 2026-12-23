import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'
import { saveChecks, startAttendance } from '@/features/attendance/attendanceApi'
import { dateKey } from '@/utils/schedule'

// Two failed presence checks in a row lock the panel.
export const MISSES_TO_LOCK = 2

const initialState = {
  active: false,
  date: null,
  attendanceId: null,
  startedAt: null,
  locked: false,
  misses: 0,
  checks: [],
}

// Face already matched in the browser: re-read the worker so a blocked account
// cannot start, then open (or reopen) today's attendance record.
export const startShift = createAsyncThunk('shift/start', async (workerId, { rejectWithValue }) => {
  try {
    const { data: worker } = await api.get(`/workers/${workerId}`)
    if (worker.status !== 'active') {
      return rejectWithValue('Hisobingiz faol emas. Administratorga murojaat qiling.')
    }
    const record = await startAttendance(worker)
    return {
      attendanceId: record.id,
      date: dateKey(new Date()),
      startedAt: record.arrivedAt,
      checks: Array.isArray(record.checks) ? record.checks : [],
    }
  } catch {
    return rejectWithValue("Davomatni yozib bo'lmadi. Server ishlayotganini tekshiring.")
  }
})

const shiftSlice = createSlice({
  name: 'shift',
  initialState,
  reducers: {
    // One presence check result. A good one clears the misses and unlocks.
    applyCheck: (state, action) => {
      const { ok, reason, at } = action.payload
      state.checks.push({ at, ok, reason })
      if (ok) {
        state.misses = 0
        state.locked = false
      } else {
        state.misses += 1
        if (state.misses >= MISSES_TO_LOCK) state.locked = true
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startShift.fulfilled, (state, action) => ({
        ...initialState,
        active: true,
        ...action.payload,
      }))
      // Logging out ends the shift.
      .addCase('auth/logout', () => initialState)
  },
})

export const { applyCheck } = shiftSlice.actions
export default shiftSlice.reducer

export const selectShift = (state) => state.shift
// A shift only counts for the day it started on.
export const selectShiftActive = (state) =>
  state.shift.active && state.shift.date === dateKey(new Date())

// Records one presence check locally and on today's attendance record.
// Returns { locked } so the caller knows whether to stop checking.
export const recordCheck = createAsyncThunk('shift/recordCheck', async ({ ok, reason }, { dispatch, getState }) => {
  dispatch(applyCheck({ ok, reason, at: new Date().toISOString() }))
  const { shift } = getState()

  try {
    await saveChecks(shift.attendanceId, {
      checks: shift.checks,
      lockedAt: shift.locked ? new Date().toISOString() : null,
    })
  } catch {
    // the check still counts locally; the record is just not updated
  }
  return { locked: shift.locked }
})
