export function getDeviceId(): string {
  const key = "ingnet_device_id";
  let id = localStorage.getItem(key);
  if (!id) {
    id = "dev-" + Math.random().toString(36).slice(2) + "-" + Date.now().toString(36);
    localStorage.setItem(key, id);
  }
  return id;
}
