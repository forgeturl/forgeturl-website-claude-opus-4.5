// Crop before upload. No source file or original metadata leaves the browser.
export async function avatarFromFile(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
    throw new Error('Invalid photo')
  }
  const image = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 200
    const ctx = canvas.getContext('2d')
    const size = Math.min(image.width, image.height)
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, 200, 200)
    ctx.drawImage(image, (image.width - size) / 2, (image.height - size) / 2, size, size, 0, 0, 200, 200)
    for (const quality of [.9, .75, .55]) {
      const url = canvas.toDataURL('image/jpeg', quality)
      if (url.startsWith('data:image/jpeg;base64,') && url.length <= 48000) return url
    }
    throw new Error('Photo is too large')
  } finally { image.close() }
}
