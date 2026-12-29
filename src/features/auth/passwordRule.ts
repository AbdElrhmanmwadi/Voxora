/** The server's limits for a new password. */
export const PASSWORD = { min: 8, max: 128 }

export const passwordValid = (password: string) => password.length >= PASSWORD.min && password.length <= PASSWORD.max
