export type AuthTokenPayload = {
  userId: string
}

export type AuthResponse = {
  token: string
  user: {
    id: string
    firstName: string
    lastName: string
    email: string
  }
}
