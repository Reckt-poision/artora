// Validation shared by the forms (instant feedback) and the Worker (the
// authority). Each validator returns a map of field -> message; empty = valid.

export type FieldErrors = Record<string, string>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[+()\d\s.-]{7,20}$/
const POSTCODE = /^[A-Z0-9][A-Z0-9 -]{2,9}$/i

export const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

export const COUNTRIES = ['United States', 'Canada', 'United Kingdom', 'France', 'Germany', 'Australia'] as const

function person(input: Record<string, unknown>, errors: FieldErrors, phoneRequired = false) {
  const name = str(input.name)
  const email = str(input.email)
  const phone = str(input.phone)
  if (name.length < 2) errors.name = 'Enter your full name.'
  else if (name.length > 120) errors.name = 'Keep your name under 120 characters.'
  if (!EMAIL.test(email)) errors.email = 'Enter a valid email address.'
  if (phoneRequired && !phone) errors.phone = 'Enter a phone number for the delivery courier.'
  else if (phone && !PHONE.test(phone)) errors.phone = 'Enter a valid phone number.'
}

export const PAYMENT_METHODS = [
  { value: 'card', label: 'Card', note: 'Secure demo checkout — no payment is taken.' },
  { value: 'transfer', label: 'Bank transfer', note: 'We email payment details and reserve the work for 48 hours.' },
  { value: 'studio', label: 'Reserve with the studio', note: 'A gallery specialist calls you to arrange payment and delivery.' },
] as const

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]['value']

export function validateCheckout(input: Record<string, unknown>, today = new Date()): FieldErrors {
  const errors: FieldErrors = {}
  person(input, errors, true)
  if (str(input.address).length < 4) errors.address = 'Enter the street address.'
  if (str(input.city).length < 2) errors.city = 'Enter the city.'
  if (str(input.state).length < 2) errors.state = 'Enter the state or region.'
  if (!POSTCODE.test(str(input.postcode))) errors.postcode = 'Enter a valid ZIP or postal code.'
  if (!COUNTRIES.includes(str(input.country) as (typeof COUNTRIES)[number])) errors.country = 'Choose a delivery country.'

  const payment = input.payment && typeof input.payment === 'object' ? (input.payment as Record<string, unknown>) : {}
  const method = str(payment.method)
  if (!PAYMENT_METHODS.some((m) => m.value === method)) {
    errors.payment = 'Choose a payment method.'
  } else if (method === 'card') {
    Object.entries(validateCard({ number: str(payment.number), expiry: str(payment.expiry), cvc: str(payment.cvc), holder: str(payment.holder) }, today)).forEach(
      ([key, value]) => {
        errors[`card.${key}`] = value
      },
    )
  }
  if (str(input.notes).length > 600) errors.notes = 'Keep delivery notes under 600 characters.'
  return errors
}

export function validateContact(input: Record<string, unknown>): FieldErrors {
  const errors: FieldErrors = {}
  person(input, errors)
  if (str(input.subject).length < 2) errors.subject = 'Add a subject.'
  const message = str(input.message)
  if (message.length < 10) errors.message = 'Tell us a little more — at least 10 characters.'
  else if (message.length > 2000) errors.message = 'Keep your message under 2,000 characters.'
  return errors
}

export function validateSubscribe(input: Record<string, unknown>): FieldErrors {
  return EMAIL.test(str(input.email)) ? {} : { email: 'Enter a valid email address.' }
}

/** Luhn check for the demo card form. Only the last four digits leave the page. */
export function luhn(digits: string) {
  let sum = 0
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i])
    if (i % 2) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return digits.length >= 13 && sum % 10 === 0
}

export function validateCard(input: { number: string; expiry: string; cvc: string; holder: string }, today = new Date()): FieldErrors {
  const errors: FieldErrors = {}
  const digits = input.number.replace(/\D/g, '')
  if (!luhn(digits) || digits.length > 19) errors.number = 'Enter a valid card number. In this demo, use 4242 4242 4242 4242.'
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(input.expiry.trim())
  if (!m) errors.expiry = 'Use MM / YY.'
  else {
    const month = Number(m[1])
    const year = 2000 + Number(m[2])
    const end = new Date(year, month, 1)
    if (month < 1 || month > 12) errors.expiry = 'Use a month from 01 to 12.'
    else if (end <= new Date(today.getFullYear(), today.getMonth(), 1)) errors.expiry = 'This card has expired.'
  }
  if (!/^\d{3,4}$/.test(input.cvc.trim())) errors.cvc = 'Enter the 3 or 4 digit code.'
  if (input.holder.trim().length < 2) errors.holder = 'Enter the name on the card.'
  return errors
}
