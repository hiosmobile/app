// What's in this version. Rewrite this for each release.
export const WHATS_NEW = {
  title: "What's new",
  intro: "Quicker to load, with a proper weather page and more ways to make the app yours.",
  items: [
    {
      icon: "speed",
      title: "Quicker to load",
      text: "The app and its wallpapers are smaller, so they use less of your data. Choosing a theme is much quicker too.",
      go: { label: "Pick a theme", path: "/settings/appearance" },
    },
    {
      icon: "partly_cloudy_day",
      title: "A new weather page",
      text: "See the next 24 hours, the week ahead, and details like wind, rain and sunset.",
      go: { label: "See the weather", path: "/weather" },
    },
    {
      icon: "my_location",
      title: "Weather that follows you",
      text: "We fixed a bug that kept a device on the first place it found. It now checks where you are when you open the app, unless you've chosen a place yourself.",
    },
    {
      icon: "cloud_sync",
      title: "Choose what syncs",
      text: "Share your theme, home page, weather place and ease of access settings between devices, or keep one device different.",
      go: { label: "Choose what syncs", path: "/settings/sync" },
    },
    {
      icon: "accessibility",
      title: "Easier to see and use",
      text: "Make text bigger or bolder, underline links, or turn down the movement.",
      go: { label: "Open ease of access", path: "/settings/accessibility" },
    },
    {
      icon: "account_circle",
      title: "A tidier profile",
      text: "Your picture, name and account buttons have a simpler look, and every button now says what it does.",
      go: { label: "See my profile", path: "/profile" },
    },
    {
      icon: "arrow_back",
      title: "A new back bar",
      text: "The bar at the top of each page now matches the rest of the app, with a clear button to go back.",
    },
    {
      icon: "grid_view",
      title: "Live tiles on your home page",
      text: "Your home page now uses tiles that turn over and open into pages. Prefer cards? Tap customise, then Mode, and pick comfortable.",
      go: { label: "How to arrange them", path: "/help/arrange-home" },
    },
  ],
};
