// What's in this version. Rewrite this for each release.
export const WHATS_NEW = {
  title: "HiMaterial 9",
  intro: "A new look for the whole app, and a home page that does more.",
  items: [
    {
      icon: "grid_view",
      title: "Live tiles",
      text: "Your home page can be tiles that turn over to show your points, bookings, offers and the weather. To switch, edit your home page, tap Mode and pick compact tiles.",
      go: { label: "Go home", path: "/" },
    },
    {
      icon: "open_in_full",
      title: "Tiles open into pages",
      text: "Tap a tile and it grows into its page. The back button takes you home, and the page shrinks back into its tile.",
    },
    {
      icon: "drag_pan",
      title: "Easier to rearrange",
      text: "Hold any tile, then drag it where you want it. Its corner buttons resize it or unpin it.",
      go: { label: "How to rearrange", path: "/help/arrange-home" },
    },
    {
      icon: "qr_code_2",
      title: "Full-screen member pass",
      text: "A bigger code that's easier to scan, with the offers on your card underneath. It works without signal once the app is open.",
      go: { label: "Show my pass", path: "/pass" },
    },
    {
      icon: "award_star",
      title: "Clearer rewards",
      text: "See your points, what they're worth and which offer you could get next.",
      go: { label: "See my rewards", path: "/hirewards" },
    },
    {
      icon: "restaurant",
      title: "Simpler ordering and booking",
      text: "Ordering food, booking a table and booking a stay now share the same design.",
      go: { label: "See the menu", path: "/restaurant/hicafe" },
    },
    {
      icon: "help",
      title: "A new help centre",
      text: "Short articles you can search, with buttons that take you to the right page.",
      go: { label: "Get help", path: "/help" },
    },
    {
      icon: "format_size",
      title: "A tidier design",
      text: "Square corners, thinner headings, and the same text and icon sizes on every page.",
    },
  ],
};
