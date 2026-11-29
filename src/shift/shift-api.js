// Thin, request-idempotent wrapper around the Stage 3 register-shift RPCs.
// No local storage, no sample data -- every figure comes from the server.
import { sb, CFG } from '../shared.js'
import { dlog } from '../debuglog.js'

/** True once the connected backend has the register-shifts migration. Matches the
 *  existing retirementAvailable()/catalogAvailable() pattern (src/inventory-state.js). */
export const registerShiftsAvailable = () => CFG.read_contracts?.register_shifts === 1

const wrap = async (name, fn) => {
  try {
    const { data, error } = await fn()
    if (error) { dlog('shift.api', `${name} FAILED: ${error.message}`); return { ok: false, error: error.message } }
    return { ok: true, ...data }
  } catch (error) {
    dlog('shift.api', `${name} THREW: ${error?.message}`)
    return { ok: false, error: error?.message || 'Could not reach the server.' }
  }
}

export const openRegisterShift = (requestId, openingCash) =>
  wrap('open_register_shift', () => sb.rpc('open_register_shift', { p_request_id: requestId, p_opening_cash: openingCash }))

export const getMyOpenRegisterShift = () =>
  wrap('get_my_open_register_shift', () => sb.rpc('get_my_open_register_shift'))

export const getRegisterShiftSummary = shiftId =>
  wrap('get_register_shift_summary', () => sb.rpc('get_register_shift_summary', { p_shift_id: shiftId }))

export const closeRegisterShift = (requestId, shiftId, countedCash, note) =>
  wrap('close_register_shift', () => sb.rpc('close_register_shift', { p_request_id: requestId, p_shift_id: shiftId, p_counted_cash: countedCash, p_note: note }))

export const forceCloseRegisterShift = (requestId, shiftId, note) =>
  wrap('force_close_register_shift', () => sb.rpc('force_close_register_shift', { p_request_id: requestId, p_shift_id: shiftId, p_note: note }))

export const listRegisterShifts = (operator = null, limit = 25, cursor = null) =>
  wrap('list_register_shifts', () => sb.rpc('list_register_shifts', {
    p_operator: operator, p_limit: limit,
    p_before_started_at: cursor?.startedAt ?? null, p_before_id: cursor?.id ?? null,
  }))

export const SHIFT_TOLERANCE = 0.005
