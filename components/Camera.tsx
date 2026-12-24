import { stance } from "../services/stance";
import React, { useRef, useState, useEffect } from "react";
import { counter } from "../services/training";
export function Camera({
  mode,
  rep,
  exercise,
}: {
  exercise: number;
  mode: string;
  rep: () => void;
}) {
  const overlay = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null),
    callback = useRef(rep);
  callback.current = rep;
  const [note, set] = useState("Loading pose model…");
  useEffect(() => {
    let closed = false,
      frame = 0,
      stream: MediaStream | undefined,
      model: import("@mediapipe/tasks-vision").PoseLandmarker | undefined;
    function stop() {
      closed = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
      model?.close();
      model = undefined;
    }
    function hide() {
      if (document.hidden) {
        stop();
        set("Paused. Reopen camera to resume.");
      }
    }
    document.addEventListener("visibilitychange", hide);
    async function start() {
      const { FilesetResolver, PoseLandmarker } =
        await import("@mediapipe/tasks-vision");
      if (closed) return;
      const vision = await FilesetResolver.forVisionTasks("/pose");
      if (closed) return;
      model = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: "/pose/lite.task" },
        runningMode: "VIDEO",
        numPoses: 1,
      });
      if (closed) return stop();
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 } },
        audio: false,
      });
      if (closed) return stop();
      const v = video.current!;
      v.srcObject = stream;
      await v.play();
      let prev = -100,
        side = -1,
        hit = counter();
      function tick(t: number) {
        if (closed) return;
        try {
          if (t - prev >= 80 && v.readyState >= 2) {
            prev = t;
            const p = model!.detectForVideo(v, t).landmarks[0];
            const cv = overlay.current!;
            if (cv.width !== v.videoWidth || cv.height !== v.videoHeight) {
              cv.width = v.videoWidth;
              cv.height = v.videoHeight;
            }
            const ctx = cv.getContext("2d")!;
            ctx.clearRect(0, 0, cv.width, cv.height);
            ctx.strokeStyle = "#60ffe7";
            ctx.lineWidth = 4;
            ctx.lineCap = "round";
            for (const [i, j] of [
              [11, 12],
              [23, 24],
              [11, 23],
              [12, 24],
              [11, 13],
              [12, 14],
              [13, 15],
              [14, 16],
              [23, 25],
              [24, 26],
              [25, 27],
              [26, 28],
            ]) {
              if (p?.[i]?.visibility > 0.65 && p[j]?.visibility > 0.65) {
                ctx.beginPath();
                ctx.moveTo(p[i].x * cv.width, p[i].y * cv.height);
                ctx.lineTo(p[j].x * cv.width, p[j].y * cv.height);
                ctx.stroke();
              }
            }
            const ids =
              mode === "hip"
                ? [11, 23, 25]
                : mode === "knee"
                  ? [23, 25, 27]
                  : mode === "raise"
                    ? [23, 11, 13]
                    : [11, 13, 15];
            const valid = (s: number) =>
              [...ids, 11, 23].every((i) => p?.[i + s]?.visibility > 0.65);
            if (!p || (!valid(0) && !valid(1))) {
              set("Move into frame • keep joints visible");
              hit(NaN, t);
            } else {
              if (side < 0 || !valid(side)) {
                side = valid(0) ? 0 : 1;
                hit = counter();
              }
              const [a, b, c] = ids.map((i) => p[i + side]);
              const dir = (q: typeof a) =>
                Math.atan2(
                  (q.y - b.y) * v.videoHeight,
                  (q.x - b.x) * v.videoWidth,
                );
              const angle =
                (Math.acos(Math.cos(dir(a) - dir(c))) * 180) / Math.PI;
              const pose = stance(exercise, p, side, cv.width, cv.height);
              set(pose.tip || pose.label + " · " + Math.round(angle) + "°");
              if (hit(pose.tip ? NaN : angle, t, mode === "raise"))
                callback.current();
            }
          }
          frame = requestAnimationFrame(tick);
        } catch {
          stop();
          set("Tracking interrupted. Use manual controls.");
        }
      }
      if (!closed) frame = requestAnimationFrame(tick);
    }
    start().catch(() => {
      if (!closed) {
        stop();
        set("Camera or model unavailable. Check permissions or log manually.");
      }
    });
    return () => {
      document.removeEventListener("visibilitychange", hide);
      stop();
    };
  }, [mode, exercise]);
  return (
    <div>
      <div style={{ position: "relative" }}>
        <video
          muted
          playsInline
          ref={video}
          style={{
            display: "block",
            width: "100%",
            maxHeight: 260,
            transform: "scaleX(-1)",
          }}
        />
        <canvas
          ref={overlay}
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            transform: "scaleX(-1)",
            pointerEvents: "none",
          }}
        />
      </div>
      <small>{note}</small>
    </div>
  );
}
