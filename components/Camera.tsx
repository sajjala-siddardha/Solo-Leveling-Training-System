import React, { useRef, useState, useEffect } from "react";
import { signals, tracker } from "../services/motion";
export function Camera({
  hunter,
  enroll,
  rep,
  coach,
  registered,
}: {
  hunter: string;
  enroll: boolean;
  rep: (id: number) => string;
  coach: (msg: string) => void;
  registered: () => void;
}) {
  const feedback = useRef(coach);
  feedback.current = coach;
  const saved = useRef(registered);
  saved.current = registered;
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
      const match = await (await import("../services/hunter")).matcher();
      if (closed) return;
      const { FilesetResolver, PoseLandmarker } =
        await import("@mediapipe/tasks-vision");
      if (closed) return;
      const vision = await FilesetResolver.forVisionTasks("/pose");
      if (closed) return;
      model = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: "/pose/lite.task" },
        runningMode: "VIDEO",
        numPoses: 2,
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
        hit = tracker(),
        verifiedUntil = 0,
        checking = false,
        lastCheck = -5000,
        epoch = 0,
        lastSeen = 0,
        lastTip = -8000,
        tipSince = 0,
        hold = 0;
      let pushCount = 0;
      let pushPhase = "Start with arms extended";
      let tip = "",
        identity = "Face the camera alone to verify.",
        center: number[] = [];
      function reset(message: string) {
        if (verifiedUntil || checking) epoch++;
        verifiedUntil = 0;
        hit = tracker();
        side = -1;
        identity = message;
        hold = 0;
      }
      function guide(message: string, t: number) {
        if (tip !== message) {
          tip = message;
          tipSince = t;
        }
        if (message && t - tipSince > 1100 && t - lastTip > 7000) {
          feedback.current(message);
          lastTip = t;
        }
      }
      function tick(t: number) {
        if (closed) return;
        try {
          if (t - prev >= 80 && v.readyState >= 2) {
            prev = t;
            const poses = model!.detectForVideo(v, t).landmarks;
            const p = poses[0];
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
            if (poses.length !== 1) {
              reset(
                poses.length
                  ? "Multiple people detected. Counting paused."
                  : "Step into view to verify.",
              );
              set(identity);
              guide(identity, t);
            } else {
              const mid = [(p[11].x + p[12].x) / 2, (p[11].y + p[12].y) / 2];
              if (
                t - lastSeen > 650 ||
                Math.hypot(mid[0] - center[0], mid[1] - center[1]) > 0.24
              )
                reset("Please face the camera again.");
              center = mid;
              lastSeen = t;
              if (
                !checking &&
                t - lastCheck > (verifiedUntil > t ? 4000 : 1100) &&
                p[0].visibility > 0.55
              ) {
                checking = true;
                lastCheck = t;
                const check = epoch;
                match(v, hunter, enroll, p[0])
                  .then((res) => {
                    if (closed || check !== epoch) return;
                    if (typeof res !== "string") {
                      if (!enroll || localStorage.getItem(hunter) !== null)
                        return reset("Restart verification.");
                      localStorage.setItem(
                        hunter,
                        JSON.stringify(Array.from(res)),
                      );
                      saved.current();
                    } else if (res === "different" || res === "multiple") {
                      reset("Hunter mismatch. Counting paused.");
                      return;
                    } else if (res === "missing") {
                      identity = "Look toward the camera to verify.";
                      return;
                    }
                    verifiedUntil = performance.now() + 15000;
                    identity = "Hunter verified";
                  })
                  .catch(() => {
                    if (!closed) {
                      stop();
                      set(
                        "Hunter verification unavailable. Check browser storage and reload.",
                      );
                    }
                  })
                  .finally(() => (checking = false));
              }
              if (t >= verifiedUntil) {
                hit = tracker();
                if (t >= hold)
                  set(
                    identity === "Hunter verified"
                      ? "Face the camera to renew verification."
                      : identity,
                  );
                guide("Look toward the camera.", t);
              } else {
                const visible = (i: number) =>
                  [11, 23].every((n) => p[n + i].visibility > 0.6);
                if (side < 0 || !visible(side)) {
                  side =
                    visible(0) &&
                    (!visible(1) ||
                      p[11].visibility + p[23].visibility >=
                        p[12].visibility + p[24].visibility)
                      ? 0
                      : 1;
                }
                const { list, tip: hint } = signals(
                  p,
                  cv.width,
                  cv.height,
                  side,
                );
                const push = list.find((x) => x.id === 16);
                if (push?.home) pushPhase = "Top · lower when ready";
                else if (push?.peak) pushPhase = "Down · return to the top";
                guide(hint, t);
                const id = hit(list, t);
                if (id !== undefined) {
                  const token = epoch;
                  const credit = () => {
                    if (
                      closed ||
                      epoch !== token ||
                      verifiedUntil <= performance.now()
                    )
                      return;
                    if (checking) {
                      setTimeout(credit, 80);
                      return;
                    }
                    const result = callback.current(id);
                    if (id === 16) pushCount++;
                    set(
                      id === 16
                        ? "Push-ups · " +
                            pushCount +
                            " this session · " +
                            result
                        : result,
                    );
                    hold = performance.now() + 1600;
                  };
                  credit();
                } else if (t >= hold)
                  set(
                    hint ||
                      (push
                        ? "Push-ups · " + pushCount + " · " + pushPhase
                        : "Verified · Watching for a full rep"),
                  );
              }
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
  }, [hunter, enroll]);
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
