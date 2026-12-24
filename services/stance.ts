type Point = { x: number; y: number; visibility: number };
export function stance(
  id: number,
  p: Point[],
  side: number,
  w: number,
  h: number,
) {
  const shoulder = p[11 + side],
    hip = p[23 + side],
    knee = p[25 + side];
  const dx = (hip.x - shoulder.x) * w,
    dy = (hip.y - shoulder.y) * h;
  const flat = Math.abs(dx) > Math.abs(dy);
  const label = flat ? "Floor posture" : "Upright posture";
  let tip = "";
  if (Math.hypot(dx, dy) < Math.min(w, h) * 0.11)
    tip = "Move closer so your torso is visible";
  else if ([16, 21].includes(id) && !flat)
    tip = "Show a side view of your floor exercise";
  else if ([7, 20, 2, 0, 10, 18].includes(id) && flat)
    tip = "Check your stance and camera angle";
  else if (id === 16) {
    if (!knee || knee.visibility <= 0.65)
      tip = "Include your knees in the frame";
    else if (
      Math.abs(dx * (knee.y - hip.y) * h - dy * (knee.x - hip.x) * w) >
      0.45 * (dx * dx + dy * dy)
    )
      tip = "Check shoulder, hip and knee alignment";
  }
  return { label, tip };
}
