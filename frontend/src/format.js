export function dinh_dang_so(x, so_chu_so = 6) {
  if (x === null || x === undefined || Number.isNaN(x)) return '—'
  const tri_tuyet_doi = Math.abs(x)
  if (tri_tuyet_doi === 0) return '0'
  if (tri_tuyet_doi < 1e-3 || tri_tuyet_doi >= 1e6) return x.toExponential(4)
  return Number(x.toFixed(so_chu_so)).toString()
}

export function dinh_dang_thoi_gian(ms) {
  return ms < 1000 ? `${ms.toFixed(1)} ms` : `${(ms / 1000).toFixed(2)} s`
}
