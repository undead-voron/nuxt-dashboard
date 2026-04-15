import { SignJWT, jwtVerify } from 'jose'

const encoder = new TextEncoder()

const accessSecret = () => encoder.encode(process.env.JWT_SECRET!)
const refreshSecret = () => encoder.encode(process.env.JWT_REFRESH_SECRET!)

type JwtPayload = {
  id: string
  email: string
}

export const signAccessToken = (payload: JwtPayload) => {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('15m')
    .sign(accessSecret())
}

export const signRefreshToken = (payload: JwtPayload) => {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(refreshSecret())
}

export const verifyAccessToken = async (token: string): Promise<JwtPayload | null> => {
  try {
    const { payload } = await jwtVerify(token, accessSecret())
    return payload as unknown as JwtPayload
  } catch {
    return null
  }
}

export const verifyRefreshToken = async (token: string): Promise<JwtPayload | null> => {
  try {
    const { payload } = await jwtVerify(token, refreshSecret())
    return payload as unknown as JwtPayload
  } catch {
    return null
  }
}
