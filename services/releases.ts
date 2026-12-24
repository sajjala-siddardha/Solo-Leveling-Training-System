export function isNewBundle(current: string, html: string) {
  const latest = html.match(
    /<script\b[^>]*\bsrc="(\/assets\/index-[\w-]+\.js)"/i,
  )?.[1];
  return !!latest && latest !== current;
}
export function canRefresh({
  saved,
  busy,
  visible,
  online,
  idle,
}: {
  saved: boolean;
  busy: boolean;
  visible: boolean;
  online: boolean;
  idle: number;
}) {
  return saved && !busy && visible && online && idle >= 60000;
}
