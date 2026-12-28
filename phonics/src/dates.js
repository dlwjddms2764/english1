export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
// 'YYYY-MM-DD'가 며칠 전인지
export const daysAgo = (key, now = new Date()) => {
  const [y, m, d] = key.split('-').map(Number)
  return Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(y, m - 1, d)) / 864e5)
}
