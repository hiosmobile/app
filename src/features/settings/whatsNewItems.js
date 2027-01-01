// What's in this version. Rewrite this for each release.
export const WHATS_NEW = {
  title: "What's new",
  intro: "Opens faster, works offline and blends in with your phone.",
  items: [
    {
      icon: "speed",
      title: "Opens much faster",
      text: "The app is now kept on your device, so it doesn't have to download every time you open it.",
    },
    {
      icon: "home",
      title: "Straight to your home page",
      text: "No more blank screen while we sign you in. Your home page opens first, and your points and bookings follow.",
      go: { label: "See my home page", path: "/" },
    },
    {
      icon: "cloud_off",
      title: "Opens without internet",
      text: "You can open the app and look around offline. Bookings, points and the weather still need a connection.",
    },
    {
      icon: "palette",
      title: "Matches your wallpaper",
      text: "On phones that support it, the bar at the top of your screen now takes its colour from your wallpaper.",
      go: { label: "Pick a wallpaper", path: "/settings/appearance" },
    },
    {
      icon: "mobile",
      title: "A sharper icon",
      text: "On Android, the app's icon is clearer and no longer gets cut off. It can take a few days to change, or you can reinstall the app.",
    },
    {
      icon: "system_update",
      title: "Easier updates",
      text: "New versions now download while you use the app. Close it fully and open it again to get them, or go to updates.",
      go: { label: "Check for updates", path: "/settings/updates" },
    },
  ],
};
