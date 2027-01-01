// Everything in the help centre. Check the real screen before changing a step:
// each one uses the words people will see on the buttons.
//
// **Double stars** make a button or tab name bold.
// `go` is the button at the end: a path, plus `tab` for pages with tabs.

export const TOPICS = [
  {
    id: "eating",
    title: "Eating",
    articles: [
      {
        id: "book-a-table",
        icon: "table_restaurant",
        title: "Book a table",
        intro: "Pick a branch, a day and a time, and we'll confirm by email.",
        keywords: "reserve reservation restaurant dinner lunch highchair",
        steps: [
          "Go to **Eat** and choose **The Highland Cafe**. It opens on **Book**.",
          "Choose your branch, then add a name and how many of you are coming.",
          "Pick the date and time.",
          "Need a highchair, or anything else? Say so in the last box. Then tap **Request booking**.",
        ],
        notes: [
          "It's a request until we reply, which is usually within an hour. You can see where it's up to on the same page, under **your bookings**.",
          "Booking a table earns you 20 HiRewards points.",
        ],
        go: { label: "Book a table", path: "/restaurant/hicafe", tab: "book" },
      },
      {
        id: "order-food",
        icon: "room_service",
        title: "Order food to your table",
        intro: "Order from your phone once you've sat down. We'll bring it over.",
        keywords: "menu basket kitchen allergy allergies allergens drink nothing reorder again",
        steps: [
          "Go to **Eat**, choose **The Highland Cafe**, then **Browse**.",
          "Choose a menu, or search all of them, and tap **+** on anything you fancy. Some dishes ask you to pick a size or extras.",
          "Tap **Review order** to open your basket.",
          "Choose your branch, then add a name and your table number.",
          "Tell us whether anyone has allergies, and what they are. Then send your order.",
        ],
        notes: [
          "Ordered it before? Open a past order on the basket page and tap **Order again** to fill your basket with the same things.",
          "If you order food without a drink, we'll ask you to add one. You can add “nothing”, but nothing isn't free.",
        ],
        go: { label: "Browse the menus", path: "/restaurant/hicafe", tab: "menu" },
      },
      {
        id: "order-coffee",
        icon: "local_cafe",
        title: "Order coffee and cake",
        intro: "Barista drinks and bakes are part of The Highland Cafe menu, so they come with the rest of your order.",
        keywords: "barista cafefiesta latte tea cappuccino cakes bakes drinks",
        steps: [
          "Go to **Eat** and choose **CafeFiesta**.",
          "Tap **Browse Barista menu**.",
          "Add what you'd like, then send your order from the basket as usual.",
        ],
        go: { label: "Open CafeFiesta", path: "/restaurant/cafefiesta" },
      },
      {
        id: "breakfast",
        icon: "egg_alt",
        title: "Check in for breakfast",
        intro: "Staying with us at weB&B? Let us know when you're ready to eat.",
        keywords: "hotel morning continental cooked rolls room number",
        steps: [
          "Go to **Eat** and choose **Breakfast check-in**.",
          "Enter your room number, your name, and when you're coming down.",
          "Tick what you'd like: continental, cooked, rolls, or something else.",
          "Tap **Check in**.",
        ],
        go: { label: "Check in for breakfast", path: "/restaurant/breakfast" },
      },
      {
        id: "change-a-booking",
        icon: "edit_calendar",
        title: "Change or cancel a booking",
        intro: "You can do this yourself while it still says pending.",
        keywords: "edit modify amend cancel refund table room stay order pending denied completed",
        steps: [
          "Go back to the page you booked on. Tables are in **Eat**, under **The Highland Cafe**. Rooms are in **Stay**.",
          "Find it in your list on that page, and tap it to open it.",
          "Tap **Edit** to change the details, or **Cancel** to call it off.",
        ],
        notes: [
          "No edit or cancel button? Then we've already dealt with it, or the time has passed. Speak to the branch or weB&B directly.",
        ],
        go: { label: "See your tables", path: "/restaurant/hicafe", tab: "book" },
      },
      {
        id: "find-a-branch",
        icon: "pin_drop",
        title: "Find a branch",
        intro: "All of our branches are on one map.",
        keywords: "location locations map where near directions address",
        steps: [
          "Go to **Eat** and choose **Locations**.",
          "Zoom in on the map and tap a pin to see which branch it is.",
        ],
        go: { label: "Open the map", path: "/restaurant/locations" },
      },
    ],
  },
  {
    id: "staying",
    title: "Staying",
    articles: [
      {
        id: "book-a-room",
        icon: "bed",
        title: "Book a room",
        intro: "Rooms at every weB&B, from singles to families.",
        keywords: "hotel webb web&b reserve reservation accessible twin double single family",
        steps: [
          "Go to **Stay**. It opens on **Book**.",
          "Choose a weB&B, your dates, and how many adults and children are coming.",
          "Pick a room type, and tell us if you need an accessible room.",
          "Add your contact details and any special requests, then tap **Confirm booking**.",
        ],
        notes: ["Your stay then appears on the same page, under **your stays**, where you can check on it or change it."],
        go: { label: "Book a room", path: "/hotelactivities", tab: "book" },
      },
      {
        id: "check-in",
        icon: "login",
        title: "Check in to your room",
        intro: "Send us your details before you arrive.",
        keywords: "hotel arrive arrival arriving booking reference car parking registration",
        steps: [
          "Go to **Stay**, then **Check-in**.",
          "Choose your weB&B, then enter your booking reference and the last name on the booking.",
          "Tell us when you'll arrive. If you're driving, you can add your registration.",
          "Tap **Complete check-in**.",
        ],
        go: { label: "Check in", path: "/hotelactivities", tab: "checkin" },
      },
      {
        id: "check-out",
        icon: "logout",
        title: "Check out",
        intro: "Let us know when you're off, and how it went.",
        keywords: "hotel leave leaving departure depart",
        steps: [
          "Go to **Stay**, then **Check-out**.",
          "Choose your weB&B, then enter your room number and last name.",
          "Tell us when you're leaving and how your stay was.",
          "Tap **Complete check-out**.",
        ],
        go: { label: "Check out", path: "/hotelactivities", tab: "checkout" },
      },
    ],
  },
  {
    id: "rewards",
    title: "Rewards",
    articles: [
      {
        id: "earn-points",
        icon: "stars",
        title: "How to earn points",
        intro: "Everyone starts with 50. You earn more when you book and order in the app.",
        keywords: "hirewards loyalty collect balance",
        facts: [
          ["Ordering food", "2 points for every £1, and never fewer than 10"],
          ["Booking a table", "20 points"],
        ],
        notes: ["Your balance is at the top of **Rewards**, along with what you're saving towards."],
        go: { label: "See your balance", path: "/hirewards" },
      },
      {
        id: "spend-points",
        icon: "shopping_bag",
        title: "Spend points on your order",
        intro: "100 points takes £5 off your food.",
        keywords: "hirewards redeem discount money off use",
        steps: [
          "Fill your basket. It needs to come to at least £5.",
          "In the basket, tick **Use 100 points for £5 off** under your items.",
          "Check the new total, then send your order.",
        ],
        notes: ["You still earn points on what's left to pay."],
        go: { label: "Open your basket", path: "/restaurant/hicafe", tab: "order" },
      },
      {
        id: "use-an-offer",
        icon: "local_activity",
        title: "Use an offer",
        intro: "Swap points for an offer, then show it when you visit.",
        keywords: "hirewards voucher vouchers coupon deal redeem expired",
        steps: [
          "Go to **Rewards** and look through **Active offers**.",
          "Tap **Add to rewards card** on the one you want, then **Confirm**.",
          "Show your member pass when you visit. The offer is listed on it.",
        ],
        notes: [
          "Each offer works once, and stays on your card for 24 hours or until it expires, whichever comes first. Add it on the day you want to use it.",
        ],
        go: { label: "See the offers", path: "/hirewards" },
      },
      {
        id: "member-pass",
        icon: "qr_code_2",
        title: "Find your member pass",
        intro: "It's the QR code that tells us who you are.",
        keywords: "hirewards qr barcode code card scan membership number",
        steps: [
          "Go to **Rewards**. Your pass is just below your points.",
          "Tap **Show full screen** to make the code bigger.",
          "Show us the code so we can scan it.",
        ],
        notes: ["For a quicker way in, pin the member pass to your home page. Tapping it opens the pass full screen."],
        go: { label: "Show my pass", path: "/pass" },
      },
    ],
  },
  {
    id: "account",
    title: "Your account",
    articles: [
      {
        id: "verify-email",
        icon: "mark_email_unread",
        title: "Verify your email",
        intro: "New accounts need this before they can be used.",
        keywords: "hiaccount sign up signup activate confirm spam link",
        steps: [
          "Open the email we sent when you signed up, and tap the link in it.",
          "Come back to HiOSMobile and tap **I've tapped the link**. If you've been logged out, log in again.",
        ],
        notes: ["Can't see it? Look in your spam folder. It's nearly always there. If it isn't, tap **Send it again**."],
      },
      {
        id: "name-and-photo",
        icon: "badge",
        title: "Change your name or photo",
        intro: "Both are on your profile.",
        keywords: "hiaccount avatar picture profile display crop",
        steps: [
          "Tap your picture in the navigation bar to open **Profile**.",
          "To change your photo, tap it and choose a new one. You can crop it before it's saved.",
          "To change your name, tap the name badge under your email.",
        ],
        go: { label: "Open your profile", path: "/profile" },
      },
      {
        id: "change-password",
        icon: "password",
        title: "Change or reset your password",
        intro: "You'll need your current one, unless you've forgotten it.",
        keywords: "hiaccount forgot forgotten security login log in",
        steps: [
          "Open **Profile** and tap the password button under your email.",
          "Enter your current password, then a new one that's at least six characters.",
          "Tap **Save changes**.",
        ],
        notes: [
          "Forgotten it? Log out, tap **Forgot your password?** on the log-in page, and we'll email you a link to set a new one.",
          "If you use Google to log in, change your password with Google instead.",
        ],
        go: { label: "Open your profile", path: "/profile" },
      },
      {
        id: "sync",
        icon: "cloud_sync",
        title: "Use your settings on another device",
        intro: "Log in with the same HiAccount and your look can follow you.",
        keywords: "hiaccount backup cloud sync restore new phone tablet",
        steps: [
          "Open **Profile** and tap **Backup and sync**.",
          "Choose what to share: appearance, home page, weather place and ease of access.",
          "Log in on your other device.",
        ],
        notes: ["Each device has its own choices, so you can keep one device different from the rest."],
        go: { label: "Open backup and sync", path: "/settings/sync" },
      },
      {
        id: "delete-account",
        icon: "warning",
        title: "Delete your account",
        intro: "This is permanent. We can't bring it back.",
        keywords: "hiaccount remove close leave data",
        steps: [
          "Open **Profile** and tap **Delete HiAccount**, at the bottom.",
          "Enter your password to confirm, then tap the delete button.",
        ],
        go: { label: "Open your profile", path: "/profile" },
      },
    ],
  },
  {
    id: "look-and-feel",
    title: "Look and feel",
    articles: [
      {
        id: "arrange-home",
        icon: "dashboard_customize",
        title: "Rearrange your home page",
        intro: "Move things about, resize them, or get rid of them.",
        keywords: "dashboard tiles widgets customise customize pin unpin resize add remove live tiles cards layout",
        steps: [
          "On **Home**, hold any tile, or tap the customise button on the greeting.",
          "Drag tiles to where you want them.",
          "Tap a tile to select it. Its corner buttons resize it or unpin it.",
          "Tap **Add** to pin something new, and **Done** when you're happy.",
        ],
        notes: [
          "On a computer, you can right-click a tile to resize or unpin it.",
          "Prefer bigger cards to tiles? Tap **Mode** while you're editing and choose **Comfortable**. To edit those, tap the floating button in the corner of the page, then **Edit widgets**.",
        ],
        go: { label: "Go home", path: "/" },
      },
      {
        id: "themes",
        icon: "palette",
        title: "Change the wallpaper and colours",
        intro: "Pick a place, a flower, or a plain colour.",
        keywords: "theme themes appearance background dark mode light night accent color",
        steps: [
          "Open **Profile** and tap **Themes**.",
          "Tap a theme to use it straight away. The app's colours change to match.",
        ],
        notes: [
          "For dark or light mode, go to **Advanced** and look for **wallpaper time-of-day**. Auto follows your device.",
        ],
        go: { label: "Open themes", path: "/settings/appearance" },
      },
      {
        id: "glass",
        icon: "blur_on",
        title: "Adjust or turn off the glass",
        intro: "The see-through effect can be tinted, blurred, or switched off.",
        keywords: "acrylic transparency transparent blur tint grain slow appearance",
        steps: [
          "Open **Profile**, tap **Themes**, then **Advanced**.",
          "Under **glass and transparency**, use the switch to turn glass on or off.",
          "With it on, you can change the tint, transparency, blur and grain.",
        ],
        go: { label: "Open themes", path: "/settings/appearance" },
      },
      {
        id: "high-contrast",
        icon: "contrast",
        title: "Make things easier to read",
        intro: "Change the text, colours and movement to suit you.",
        keywords: "accessibility ease of access legibility vision eyesight contrast text size bigger bold motion animation",
        steps: [
          "Open **Profile** and tap **Ease of access**.",
          "Choose a **text size**, or turn on **Bold text** or **High-contrast UI**.",
          "Turn on **Reduce motion** to stop things sliding and turning over.",
        ],
        notes: ["High contrast hides your wallpaper and glass. They come back when you turn it off."],
        go: { label: "Open ease of access", path: "/settings/accessibility" },
      },
    ],
  },
];

const ALL = TOPICS.flatMap((topic) =>
  topic.articles.map((article) => ({ ...article, topic }))
);

export const findArticle = (id) => ALL.find((article) => article.id === id);

// "Check-in", "check in" and "checkin" should all find the same thing
const squash = (text) => text.toLowerCase().replace(/[^a-z0-9£]/g, "");

const INDEX = ALL.map((article) => ({
  article,
  title: squash(article.title),
  about: squash(`${article.keywords} ${article.topic.title} ${article.intro}`),
  body: squash(
    [
      ...(article.steps || []),
      ...(article.notes || []),
      ...(article.facts || []).flat(),
    ].join(" ")
  ),
}));

// Little words match nearly everything, so they don't count
const IGNORED = new Set(
  "a an and are can do does for how i in is it me my of on or the to what where with you your".split(" ")
);

export function searchArticles(query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const useful = words.filter((word) => !IGNORED.has(word));
  const terms = (useful.length ? useful : words).map(squash).filter(Boolean);
  if (!terms.length) return [];

  return INDEX.map(({ article, title, about, body }) => {
    let score = 0;
    for (const term of terms) {
      if (title.includes(term)) score += 4;
      else if (about.includes(term)) score += 2;
      else if (body.includes(term)) score += 1;
      else return null;
    }
    return { article, score };
  })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map(({ article }) => article);
}
