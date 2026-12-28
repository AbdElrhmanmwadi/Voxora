import type { AxiosResponse } from 'axios'

export function filenameFromContentDisposition(header: string | undefined, fallback: string) {
  const encoded = header?.match(/filename\*=UTF-8''([^;]+)/i)?.[1]
  if (encoded) {
    try {
      return decodeURIComponent(encoded)
    } catch {
      // Not valid percent-encoding: use the plain name.
    }
  }
  return header?.match(/filename="?([^";]+)"?/i)?.[1] ?? fallback
}

export function saveBlobResponse(response: AxiosResponse<Blob>, fallback: string, rename = (name: string) => name) {
  const url = URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.download = rename(filenameFromContentDisposition(response.headers['content-disposition'], fallback))
  link.click()
  // Some browsers start reading the file only after this task ends.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
