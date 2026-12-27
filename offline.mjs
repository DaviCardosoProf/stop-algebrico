import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter(
    (f) =>
      f.isFile() &&
      !["sw.js", "index.html"].includes(f.name) &&
      !f.name.endsWith(".txt"),
  )
  .map((f) =>
    ("/" + f.parentPath.slice(4) + "/" + f.name)
      .replaceAll("\\", "/")
      .replace(/^\/+/, "/"),
  );
files.push("/");
const manifest = files.map((p) =>
  readFileSync("dist" + (p === "/" ? "/index.html" : p)),
);
const key =
  "dc-v2-" +
  createHash("sha256")
    .update(Buffer.concat(manifest))
    .digest("hex")
    .slice(0, 16);
const worker = `
const name=${JSON.stringify(key)},files=${JSON.stringify(files)};
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(cache=>cache.addAll(files.map(p=>new Request(p,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('dc-v2-')&&k!==name).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==location.origin||!files.includes(url.pathname))return;
 e.respondWith(caches.open(name).then(cache=>cache.match(url.pathname)).then(hit=>hit||fetch(e.request)));
});`;
writeFileSync("dist/sw.js", worker);
