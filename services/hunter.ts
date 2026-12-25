import * as face from "face-api.js";
let loading: Promise<void[]> | undefined;
export async function matcher() {
  loading ??= Promise.all([
    face.nets.tinyFaceDetector.loadFromUri("/hunter"),
    face.nets.faceLandmark68TinyNet.loadFromUri("/hunter"),
    face.nets.faceRecognitionNet.loadFromUri("/hunter"),
  ]);
  try {
    await loading;
  } catch (e) {
    loading = undefined;
    throw e;
  }
  return async (
    video: HTMLVideoElement,
    key: string,
    enroll: boolean,
    nose: { x: number; y: number },
  ) => {
    const hits = await face
      .detectAllFaces(
        video,
        new face.TinyFaceDetectorOptions({
          inputSize: 416,
          scoreThreshold: 0.52,
        }),
      )
      .withFaceLandmarks(true)
      .withFaceDescriptors();
    if (hits.length !== 1) return hits.length ? "multiple" : "missing";
    const {
      descriptor,
      detection: { box },
    } = hits[0];
    if (
      box.width < 52 ||
      Math.abs(nose.x * video.videoWidth - box.x - box.width / 2) >
        box.width * 0.7 ||
      Math.abs(nose.y * video.videoHeight - box.y - box.height / 2) >
        box.height * 0.7
    )
      return "missing";
    const stored = localStorage.getItem(key);
    if (!stored) return enroll ? descriptor : "missing";
    const ref = JSON.parse(stored);
    return Array.isArray(ref) &&
      ref.length === 128 &&
      face.euclideanDistance(ref, descriptor) < 0.49
      ? "match"
      : "different";
  };
}
