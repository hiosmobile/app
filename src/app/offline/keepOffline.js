// Saves the app on the device, and swaps it for a newer one when asked
const GIVE_UP_MS = 30000;

// Waits for the page to finish first, so it doesn't slow the first visit down
export function keepOffline() {
  if (!("serviceWorker" in navigator)) return;
  const start = () =>
    navigator.serviceWorker
      .register("./sw.js")
      .catch((err) => console.error("Couldn't save the app for offline:", err));
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}

const reaches = (worker, states) =>
  new Promise((resolve) => {
    const check = () => {
      if (!states.includes(worker.state)) return;
      worker.removeEventListener("statechange", check);
      resolve();
    };
    worker.addEventListener("statechange", check);
    check();
  });

// "redundant" means it couldn't finish, such as when the internet drops
async function swap(workers) {
  const registration = await workers.getRegistration();
  if (!registration) return;
  await registration.update();
  const next = registration.installing ?? registration.waiting;
  if (!next) return;
  await reaches(next, ["installed", "activated", "redundant"]);
  next.postMessage("update");
  await reaches(next, ["activated", "redundant"]);
}

// Restarts the app either way, so the button always does something
export async function updateApp(
  reload = () => window.location.reload(),
  workers = navigator.serviceWorker,
) {
  let timer;
  const tooLong = new Promise((resolve) => {
    timer = setTimeout(resolve, GIVE_UP_MS);
  });
  try {
    if (workers) await Promise.race([swap(workers), tooLong]);
  } catch (err) {
    console.error("Couldn't swap to the new version:", err);
  }
  clearTimeout(timer);
  reload();
}
