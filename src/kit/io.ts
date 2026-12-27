export function download(
  name: string,
  data: string,
  type = "application/json",
) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
export function read<T>(k: string, def: T): T {
  try {
    return JSON.parse(localStorage.getItem(k) ?? "null") ?? def;
  } catch {
    return def;
  }
}
export function pref(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
}
let db: Promise<IDBDatabase> | undefined;
function open() {
  return (db ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("dc-aula", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("dados");
    req.onsuccess = () => resolve(req.result);
    req.onerror = req.onblocked = () =>
      reject(Error("Armazenamento indisponível"));
  }));
}
export async function save(k: string, value: unknown) {
  const data = JSON.parse(JSON.stringify(value)),
    conn = await open();
  await new Promise<void>((resolve, reject) => {
    const tx = conn.transaction("dados", "readwrite");
    tx.objectStore("dados").put(data, k);
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(tx.error);
  });
}
export async function load<T>(k: string): Promise<T | undefined> {
  const conn = await open();
  return new Promise((resolve, reject) => {
    const r = conn.transaction("dados").objectStore("dados").get(k);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
export async function full() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    alert("Use a opção de tela cheia do seu navegador.");
  }
}
let sound: AudioContext | undefined;
export function beep(hz = 550) {
  try {
    sound ??= new AudioContext();
    if (sound.state === "suspended") void sound.resume();
    const o = sound.createOscillator(),
      g = sound.createGain();
    o.frequency.value = hz;
    g.gain.value = 0.09;
    g.gain.exponentialRampToValueAtTime(0.00001, sound.currentTime + 0.32);
    o.connect(g);
    g.connect(sound.destination);
    o.start();
    o.stop(sound.currentTime + 0.33);
  } catch {}
}
