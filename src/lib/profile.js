export const US_STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA PR RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ')

export const EMPTY_PROFILE = { full_name: '', phone: '', home_type: 'house', street: '', unit: '', city: '', state: '', zip: '' }

// Keep 10 digits; accept a leading US country code.
export function normalizePhone(value) {
  const digits = value.replace(/\D/g, '')
  return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits
}

export function toRow(form) {
  const row = {}
  for (const key of Object.keys(EMPTY_PROFILE)) row[key] = String(form[key] ?? '').trim()
  row.phone = normalizePhone(row.phone)
  row.unit = row.unit || null
  return row
}

// Returns the names of the fields that are not valid. Mirrors the database checks.
export function invalidFields(row) {
  const bad = []
  if (row.full_name.length < 2) bad.push('full_name')
  if (!/^[0-9]{10}$/.test(row.phone)) bad.push('phone')
  if (row.street.length < 3) bad.push('street')
  if (row.home_type === 'apartment' && !row.unit) bad.push('unit')
  if (row.city.length < 2) bad.push('city')
  if (!US_STATES.includes(row.state)) bad.push('state')
  if (!/^[0-9]{5}(-[0-9]{4})?$/.test(row.zip)) bad.push('zip')
  return bad
}
