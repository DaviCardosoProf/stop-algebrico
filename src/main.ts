import { mount } from "svelte";
import App from "./App.svelte";
import "./kit/base.css";
import "./style.css";
mount(App, { target: document.getElementById("app")! });
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("/sw.js", { updateViaCache: "none" })
    .catch(() => console.warn("Modo offline indisponível"));
}
