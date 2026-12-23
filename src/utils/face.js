// Face recognition in the browser (@vladmandic/face-api). The library and its
// models are loaded on first use, so the rest of the app stays light.
// Only a 128-number descriptor of the face is stored, never the photo.

const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/'

// Two descriptors are the same person when their distance is below this.
// 0.6 is the library default; 0.5 is stricter to avoid mix-ups.
export const MATCH_THRESHOLD = 0.5

let loading = null

export function loadFaceApi() {
  if (!loading) {
    loading = import('@vladmandic/face-api')
      .then(async (faceapi) => {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ])
        return faceapi
      })
      .catch((error) => {
        loading = null // allow a retry
        throw error
      })
  }
  return loading
}

// Detect exactly one face. Returns { descriptor } or { error: 'none' | 'many' }.
export async function detectDescriptor(input) {
  const faceapi = await loadFaceApi()
  const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 })
  const faces = await faceapi.detectAllFaces(input, options).withFaceLandmarks().withFaceDescriptors()

  if (faces.length === 0) return { error: 'none' }
  if (faces.length > 1) return { error: 'many' }
  return { descriptor: Array.from(faces[0].descriptor) }
}

export function averageDescriptors(list) {
  const size = list[0].length
  return Array.from({ length: size }, (_, index) =>
    Number((list.reduce((sum, item) => sum + item[index], 0) / list.length).toFixed(4)),
  )
}

export function faceDistance(a, b) {
  let sum = 0
  for (let index = 0; index < a.length; index += 1) {
    const diff = a[index] - b[index]
    sum += diff * diff
  }
  return Math.sqrt(sum)
}

// Closest enrolled worker under the threshold, or null.
export function findMatch(descriptor, workers, threshold = MATCH_THRESHOLD) {
  let best = null
  workers.forEach((worker) => {
    if (!Array.isArray(worker.faceDescriptor) || worker.faceDescriptor.length !== descriptor.length) return
    const distance = faceDistance(descriptor, worker.faceDescriptor)
    if (distance < threshold && (!best || distance < best.distance)) best = { worker, distance }
  })
  return best
}

// True when `descriptor` is the face stored for this one worker.
export function matchesWorker(descriptor, worker, threshold = MATCH_THRESHOLD) {
  if (!Array.isArray(worker?.faceDescriptor) || worker.faceDescriptor.length !== descriptor.length) return false
  return faceDistance(descriptor, worker.faceDescriptor) < threshold
}

export async function startCamera(video) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Brauzer kamerani qo\'llamaydi (HTTPS yoki localhost kerak)')
  }
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: 640, height: 480, facingMode: 'user' },
    audio: false,
  })
  video.srcObject = stream
  await video.play()
  return stream
}

export function stopCamera(stream) {
  stream?.getTracks().forEach((track) => track.stop())
}
