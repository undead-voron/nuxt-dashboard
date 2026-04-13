import jwt from 'jsonwebtoken'
import process from 'process'

const SECRET = process.env.JWT_SECRET // move to env later

export const signToken = (payload: any) => {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' })
}

export const verifyToken = (token: string) => {
  try {
    return jwt.verify(token, SECRET)
  } catch {
    return null
  }
}