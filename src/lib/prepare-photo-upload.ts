export async function preparePhotoUpload(file: File, limitMb: number): Promise<Blob> {
  const limit = limitMb * 1024 * 1024
  if (file.size <= limit) return file

  const header = new Uint8Array(await file.slice(0, 3).arrayBuffer())
  if (header[0] !== 0xff || header[1] !== 0xd8 || header[2] !== 0xff) {
    throw new Error('Foto PNG atau WebP harus berukuran maksimal ' + limitMb + ' MB. JPEG besar dapat diperkecil otomatis.')
  }
  if (file.size > 32 * 1024 * 1024) throw new Error('Ukuran JPEG maksimum 32 MB.')

  const image = await createImageBitmap(file).catch(() => {
    throw new Error('Browser tidak dapat membaca JPEG ini. Coba ekspor ulang foto, lalu unggah kembali.')
  })
  try {
    const scale = Math.min(1, 2400 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) throw new Error('Browser tidak dapat memperkecil foto ini. Coba browser lain atau perkecil foto sebelum diunggah.')
    context.imageSmoothingQuality = 'high'
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    for (const quality of [0.95, 0.9]) {
      const resized = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', quality))
      if (resized && resized.size <= limit) return resized
    }
    throw new Error('JPEG masih melebihi batas unggah ' + limitMb + ' MB. Coba perkecil dimensi foto.')
  } finally {
    image.close()
  }
}
