/** Định dạng số: dùng dạng mũ khi quá nhỏ / quá lớn. */
export function fmt(v, digits = 6) {
  if (v === null || v === undefined || Number.isNaN(v)) return '—'
  const a = Math.abs(v)
  if (a === 0) return '0'
  if (a < 1e-3 || a >= 1e6) return v.toExponential(4)
  return Number(v.toFixed(digits)).toString()
}

export function fmtTime(ms) {
  return ms < 1000 ? `${ms.toFixed(1)} ms` : `${(ms / 1000).toFixed(2)} s`
}
