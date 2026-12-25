import React from "react";
import * as T from "three";
import { gates, type Run } from "../services/raids";
import type { InventoryItem } from "../services/inventoryService";
import type { Exchange } from "./BattleStage";
export default function Arena({
  run,
  gear,
  squad,
  clip,
  still,
  aura = "#52edff",
}: {
  run: Run;
  gear: InventoryItem[];
  squad: number[];
  clip?: Exchange;
  still: boolean;
  aura?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null),
    action = React.useRef(clip);
  action.current = clip;
  React.useEffect(() => {
    const root = ref.current!;
    let gl: T.WebGLRenderer;
    try {
      gl = new T.WebGLRenderer({ antialias: true });
    } catch {
      return;
    }
    gl.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    const scene = new T.Scene(),
      cam = new T.PerspectiveCamera(38, 2, 0.1, 60);
    scene.background = new T.Color("#090d21");
    scene.fog = new T.FogExp2("#141331", 0.058);
    const tint = gates[run.gate][4];
    const geo = [
      new T.BoxGeometry(),
      new T.OctahedronGeometry(0.68),
      new T.CylinderGeometry(0.5, 0.5, 1, 32),
      new T.ConeGeometry(0.6, 1, 5),
      new T.TorusGeometry(1, 0.009, 5, 72),
    ];
    const mats = new Map<string, T.Material>();
    function part(
      parent: T.Object3D,
      k: number,
      color: string,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      lit = false,
    ) {
      const key = color + lit;
      if (!mats.has(key))
        mats.set(
          key,
          lit
            ? new T.MeshBasicMaterial({ color })
            : new T.MeshStandardMaterial({ color, flatShading: true }),
        );
      const m = new T.Mesh(geo[k], mats.get(key)!);
      m.scale.set(w, h, d);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    }
    scene.add(new T.HemisphereLight(0xccefff, 0x643996, 1.8));
    const light = new T.DirectionalLight(0xfffaff, 2.2);
    light.position.set(3, 6, 4);
    scene.add(light);
    part(scene, 2, "#202541", 0, -0.25, 0, 10, 0.5, 10);
    for (const radius of [1.1, 4, 4.3])
      part(
        scene,
        4,
        radius === 4 ? tint : "#586895",
        0,
        0.01,
        0,
        radius,
        radius,
        1,
        true,
      ).rotation.x = Math.PI / 2;
    part(scene, 2, tint, 0, 3, -9, 3, 0.1, 3, true).rotation.x = Math.PI / 2;
    for (let i = -8; i <= 8; i++) {
      const h = 3 + Math.sin(i * 8) * 2;
      part(
        scene,
        0,
        "#262743",
        i * 1.6,
        h / 2,
        -6 - Math.cos(i),
        0.85,
        h,
        0.9,
      ).rotation.z = 0.1 * Math.sin(i);
      part(
        scene,
        1,
        tint,
        i * 0.53,
        0.13,
        -Math.sqrt(21 - i * i * 0.28),
        0.08,
        0.25,
        0.08,
        true,
      );
    }
    const item = (slot: string) => gear.find((g) => g.slot === slot);
    function fighter(x: number, size: number, col: string, monster: boolean) {
      const body = new T.Group();
      scene.add(body);
      body.position.x = x;
      body.scale.setScalar(size);
      body.rotation.y = x > 0 ? -1.1 : 1.1;
      const steel = monster ? "#42375c" : item("armor") ? "#6082a0" : "#33364c";
      part(body, 1, steel, 0, 1.1, 0, 0.79, 0.94, 0.5);
      part(body, 1, col, 0, 1.22, 0.28, 0.22, 0.37, 0.08, true);
      part(body, 0, "#171b30", 0, 1.65, 0, 0.43, 0.43, 0.44);
      part(body, 0, col, 0, 1.66, 0.23, 0.39, 0.062, 0.04, true);
      if (!monster && item("cloak"))
        part(body, 0, "#7243ae", 0, 0.9, -0.48, 0.78, 1.34, 0.05).rotation.x =
          0.33;
      const arm = new T.Group();
      for (const s of [-1, 1]) {
        part(
          body,
          0,
          "#161832",
          s * 0.18,
          0.49,
          s * 0.13,
          0.21,
          0.78,
          0.24,
        ).rotation.x = s * 0.22;
        part(
          body,
          0,
          !monster && item("boots") ? steel : "#161832",
          s * 0.18,
          0.14,
          s * 0.22 + 0.05,
          0.26,
          0.27,
          0.4,
        );
        part(body, 1, steel, s * 0.42, 1.36, 0, 0.48, 0.48, 0.5);
        if (monster) {
          part(
            body,
            3,
            col,
            s * 0.27,
            1.96,
            0,
            0.18,
            0.69,
            0.21,
            true,
          ).rotation.z = -s * 0.53;
          for (let j = 0; j <= run.room; j++)
            part(
              body,
              1,
              steel,
              s * (0.66 + j * 0.18),
              1.4 + j * 0.18,
              -0.37,
              0.32,
              1.38,
              0.39,
            ).rotation.z = -s * 0.6;
        }
        const joint = s === 1 ? arm : new T.Group();
        body.add(joint);
        joint.position.set(s * 0.44, 1.34, 0.04);
        part(joint, 0, steel, 0, -0.29, 0.14, 0.2, 0.67, 0.22).rotation.x =
          -0.48;
        part(
          joint,
          1,
          monster || item("gloves") ? col : steel,
          0,
          -0.58,
          0.31,
          0.31,
          0.32,
          0.31,
        );
        if (monster)
          part(
            joint,
            3,
            col,
            0,
            -0.65,
            0.56,
            0.21,
            0.57,
            0.18,
            true,
          ).rotation.x = 1.88;
      }
      const sword = item("weapon");
      if (!monster && sword) {
        part(arm, 0, "#ffc977", 0, -0.52, 0.5, 0.51, 0.09, 0.09);
        part(
          arm,
          1,
          col,
          0,
          -0.22,
          1.08,
          0.16 + 0.04 * (sword.id % 4),
          0.15,
          1.29,
          true,
        ).rotation.x = -0.48;
      }
      return { body, arm, x };
    }
    const hero = fighter(-1.65, 1, aura, false),
      boss = fighter(1.65, 0.84 + run.room * 0.29, tint, true);
    const allies = squad.map((n, i) => {
      const f = fighter(-2.7 + i * 0.48, 0.48, gates[n][4], true);
      f.body.position.z = -0.8 - i * 0.68;
      return f;
    });
    const jewel = new T.Group();
    hero.body.add(jewel);
    jewel.position.set(-0.23, 1.26, 0.36);
    jewel.rotation.y = -1.1;
    if (run.relic) {
      const color = run.relic.color;
      part(jewel, 1, color, 0, 0, 0, 0.23, 0.36, 0.18, true);
      part(jewel, 1, "#ffffff", 0, 0, 0.11, 0.09, 0.2, 0.05, true);
      const rank = run.relic.level;
      if (run.relic.id === "void")
        part(
          jewel,
          2,
          "#100d27",
          0,
          0,
          0.16,
          0.17,
          0.04,
          0.17,
          true,
        ).rotation.x = Math.PI / 2;
      if (run.relic.id === "ruby")
        part(
          jewel,
          3,
          "#fff2ea",
          0,
          -0.18,
          0.09,
          0.14,
          0.27,
          0.09,
          true,
        ).rotation.z = Math.PI;
      if (run.relic.id === "frost")
        for (let i = 0; i < 3; i++)
          part(
            jewel,
            0,
            "#ffffff",
            0,
            0,
            0.14,
            0.025,
            0.34,
            0.03,
            true,
          ).rotation.z = (i * Math.PI) / 3;
      if (rank >= 3)
        for (const side of [-1, 1])
          for (let i = 0; i < 3; i++)
            part(
              jewel,
              1,
              color,
              side * (0.23 - i * 0.025),
              0.09 - i * 0.09,
              0,
              0.095,
              0.31 - i * 0.04,
              0.07,
              true,
            ).rotation.z = -side * (0.99 + 0.18 * i);
      if (rank >= 4)
        for (let i = -1; i <= 1; i++)
          part(
            jewel,
            3,
            "#ffd477",
            i * 0.09,
            0.235,
            0.015,
            0.094,
            i ? 0.17 : 0.28,
            0.08,
            true,
          ).rotation.z = -i * 0.38;
      if (rank >= 5) part(jewel, 4, "#ffe09a", 0, 0, 0, 0.35, 0.35, 0.36, true);
      if (rank >= 2) part(jewel, 4, color, 0, 0, 0.04, 0.22, 0.22, 0.22, true);
      for (let i = 0; i < run.relic.level; i++) {
        const angle = (i * Math.PI * 2) / run.relic.level;
        part(
          jewel,
          1,
          color,
          0.22 * Math.sin(angle),
          0.22 * Math.cos(angle),
          0.05,
          0.055,
          0.085,
          0.05,
          true,
        );
      }
    }
    const flash = part(scene, 1, aura, 1, 1, 1, 0.1, 0.1, 0.1, true);
    const resize = new ResizeObserver(() => {
      const w = root.clientWidth,
        h = root.clientHeight;
      if (w * h) {
        gl.setSize(w, h);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
      }
    });
    resize.observe(root);
    root.appendChild(gl.domElement);
    const lost = () => gl.domElement.remove();
    gl.domElement.addEventListener("webglcontextlost", lost);
    let drawn = -100;
    let last: Exchange | undefined,
      started = 0;
    gl.setAnimationLoop((t) => {
      if (document.hidden || t - drawn < (still ? 250 : 30)) return;
      drawn = t;
      const a = action.current;
      if (a !== last) {
        started = t;
        last = a;
      }
      const p = a && !still ? (t - started) / 1260 : 2;
      const wave = (v: number) =>
        Math.sin(Math.PI * Math.min(1, Math.max(0, v)));
      const hit = a?.move === "Elixir" ? 0 : wave(p * 1.96),
        counter = a && a.after.hp < a.before.hp ? wave((p - 0.49) * 2) : 0;
      jewel.scale.setScalar(
        1 +
          (still ? 0 : 0.07 * Math.sin(t * 0.004)) +
          (a?.move === "Relic" ? wave(p * 1.8) * 0.95 : 0),
      );
      hero.body.rotation.z = run.result === "Defeat" ? 1.28 : 0;
      const dead =
        run.result === "Victory"
          ? 1
          : a && (a.after.room !== run.room || a.after.result === "Victory")
            ? Math.min(1, Math.max(0, (p - 0.28) * 3))
            : 0;
      const dash =
        a?.move === "Relic" || a?.move === "Guard" || a?.move === "Legion"
          ? 0
          : hit;
      hero.body.position.x = hero.x + dash * 1.87 - counter * 0.29;
      hero.arm.rotation.x = 0.25 + hit * 1.47;
      boss.body.position.x = boss.x - 1.85 * counter + hit * 0.28;
      boss.arm.rotation.x = counter * 1.6;
      boss.body.rotation.z = -dead * 1.42 - hit * 0.16;
      allies.forEach((f, i) => {
        f.body.position.x =
          f.x +
          (a?.move === "Legion" ||
          (a?.move === "Relic" && run.relic?.id === "night")
            ? 3.6
            : 0.44) *
            wave(p * 1.8 - i * 0.09);
      });
      for (const f of [hero, boss, ...allies])
        f.body.position.y = still ? 0 : 0.035 * Math.sin(t * 0.003 + f.x);
      flash.position.x = counter > 0.1 ? -0.95 : 1.1;
      flash.scale.set(
        0.12,
        Math.max(0, Math.max(hit, counter) - 0.81) *
          (a?.move === "Burst" ? 15 : 8),
        0.1,
      );
      flash.rotation.z = -0.72;
      cam.position.set(0, 2.55, Math.max(5.2, 9.6 / cam.aspect) - hit * 0.45);
      cam.lookAt(0, 1.16, 0);
      gl.render(scene, cam);
    });
    return () => {
      resize.disconnect();
      gl.setAnimationLoop(null);
      gl.domElement.removeEventListener("webglcontextlost", lost);
      lost();
      geo.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      gl.dispose();
    };
  }, [
    run.gate,
    run.room,
    run.relic?.id,
    run.relic?.level,
    gear.map((g) => g.id).join(),
    squad.join(),
    still,
    aura,
  ]);
  return (
    <div
      aria-hidden
      ref={ref}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        borderRadius: 12,
      }}
    />
  );
}
