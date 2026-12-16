import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  PageHeader,
  Card,
  MenuActionBtn,
  Row,
  Col,
  SubNavPills,
  InfoBubble,
  TextInput,
  Modal,
} from "../../components/HiMaterial";

// Full registry of comprehensive HiOSMobile Help guides & topics
const HELP_ARTICLES = [
  // --- DINING & CAFE ---
  {
    id: "dining-book-table",
    category: "dining",
    categoryLabel: "Dining & Cafe",
    title: "Booking a table at The Highland Cafe",
    icon: "restaurant",
    badge: "Popular",
    readTime: "1 min read",
    summary: "Reserve a dining table for you and your guests at any Highland Cafe branch.",
    actionPath: "/restaurant/hicafe",
    actionLabel: "Open The Highland Cafe",
    steps: [
      "Tap the restaurant icon on your navigation bar to open the Eat section.",
      "Select 'The Highland Cafe' to open our main dining portal.",
      "Ensure the 'Book' tab is active at the top of the page.",
      "Choose your preferred branch location, reservation date, time, and party size.",
      "Provide your contact details and specify any dietary preferences or seating requests.",
      "Submit the form to receive an instant table booking confirmation.",
    ],
    tip: "You can view, amend, or cancel your active table bookings anytime in 'My Activity' under the Restaurant section.",
  },
  {
    id: "dining-order-food",
    category: "dining",
    categoryLabel: "Dining & Cafe",
    title: "Ordering food to your table",
    icon: "room_service",
    badge: "Essential",
    readTime: "2 min read",
    summary: "Order gourmet dishes and drinks directly to your table without waiting for table service.",
    actionPath: "/restaurant/hicafe",
    actionLabel: "Order food now",
    steps: [
      "Tap the restaurant icon on the navigation bar to enter the Dining hub.",
      "Select 'The Highland Cafe' and switch to the 'Order' tab at the top.",
      "Select your branch location and enter your current table number.",
      "Browse our menus: Classics, Worldwide Flavours, Pizza, and Gastro specials.",
      "Select dishes, indicate any allergens, and customize your orders.",
      "Submit your order. Our kitchen team will prepare and deliver your meal directly to your table.",
    ],
    tip: "Double check your table number before submitting so our staff delivers your meal without delay!",
  },
  {
    id: "dining-cafefiesta",
    category: "dining",
    categoryLabel: "Dining & Cafe",
    title: "CafeFiesta coffee & drinks ordering",
    icon: "local_cafe",
    badge: "Coffee",
    readTime: "1 min read",
    summary: "Order artisan coffees, specialty teas, and handcrafted drinks for quick pickup or table delivery.",
    actionPath: "/restaurant/cafefiesta",
    actionLabel: "Visit CafeFiesta",
    steps: [
      "Go to 'Eat' / Restaurant from your navigation bar.",
      "Tap 'CafeFiesta' under the Coffee section.",
      "Select your nearest branch location.",
      "Choose your drink (Espresso, Latte, Cappuccino, Flat White, Hot Chocolate, or specialty drinks).",
      "Customize drink size, milk preference (dairy, oat, soya, almond), and sweetness.",
      "Submit your order for fast pickup or table delivery.",
    ],
    tip: "CafeFiesta offers plant-based dairy alternatives (oat, almond, soya) at zero extra charge.",
  },
  {
    id: "dining-breakfast-checkin",
    category: "dining",
    categoryLabel: "Dining & Cafe",
    title: "Breakfast check-in for weB&B guests",
    icon: "egg_alt",
    badge: "Hotel Guests",
    readTime: "1 min read",
    summary: "Heading down for morning breakfast? Check-in swiftly using your room number.",
    actionPath: "/restaurant/breakfast",
    actionLabel: 'Breakfast check-in',
    steps: [
      "When you are ready for breakfast, open the Restaurant tab in HiOSMobile.",
      "Select 'Breakfast check-in'.",
      "Input your weB&B room number and the number of guests in your party.",
      "Submit the check-in form. Our breakfast host will seat you upon arrival.",
    ],
    tip: "Breakfast is served between 07:00 and 10:30 daily. Checking in via the app helps reduce lobby waiting times.",
  },
  {
    id: "dining-locations",
    category: "dining",
    categoryLabel: "Dining & Cafe",
    title: "Finding restaurant branches & opening hours",
    icon: "location_on",
    badge: "Guide",
    readTime: "1 min read",
    summary: "Locate nearby Highland Cafe branches, view maps, contact info, and directions.",
    actionPath: "/restaurant/locations",
    actionLabel: "View locations map",
    steps: [
      "Navigate to the Restaurant page from the navigation bar.",
      "Tap 'Locations' under the restaurant menu.",
      "Explore the interactive map with pins for every branch.",
      "Tap any location pin to view full address, operating hours, contact phone number, and directions.",
    ],
    tip: "Use the map zoom controls to check nearby parking and public transport options.",
  },

  // --- HOTEL & weB&B ---
  {
    id: "hotel-book-room",
    category: "hotel",
    categoryLabel: "Hotel & weB&B",
    title: "Booking a room at weB&B",
    icon: "bed",
    badge: "Popular",
    readTime: "2 min read",
    summary: "Book boutique hotel accommodation across our luxury weB&B destinations.",
    actionPath: "/hotelactivities",
    actionLabel: "Book a room",
    steps: [
      "Tap the 'Hotel' icon on the navigation rail.",
      "Ensure the 'Book' tab is selected at the top.",
      "Select your preferred weB&B destination location.",
      "Choose your arrival (check-in) and departure (check-out) dates.",
      "Specify the number of adults and children staying.",
      "Select room type (Standard, Deluxe Suite, Penthouse) and accessibility options.",
      "Provide guest names, contact email, phone number, and any special requests.",
      "Confirm booking to receive your reservation confirmation.",
    ],
    tip: "HiRewards members automatically earn loyalty points on every room reservation made through HiOSMobile.",
  },
  {
    id: "hotel-checkin",
    category: "hotel",
    categoryLabel: "Hotel & weB&B",
    title: "Digital check-in upon arrival",
    icon: "done_all",
    badge: "Convenient",
    readTime: "1 min read",
    summary: "Skip the front desk queue with instant digital check-in directly from your phone.",
    actionPath: "/hotelactivities",
    actionLabel: "Digital check-in",
    steps: [
      "When arriving at the hotel, open the 'Hotel' section on HiOSMobile.",
      "Tap the 'Check-in' tab at the top.",
      "Select your hotel branch location.",
      "Confirm your arrival date and reservation details.",
      "Submit the check-in form to notify reception and activate your stay.",
    ],
    tip: "Standard check-in begins at 15:00. For early check-in, mention this in your booking notes or speak with the front desk.",
  },
  {
    id: "hotel-checkout",
    category: "hotel",
    categoryLabel: "Hotel & weB&B",
    title: "Express digital check-out",
    icon: "logout",
    badge: "Departure",
    readTime: "1 min read",
    summary: "Check-out seamlessly on departure day without waiting in the lobby.",
    actionPath: "/hotelactivities",
    actionLabel: "Express check-out",
    steps: [
      "On your day of departure, open the 'Hotel' section in HiOSMobile.",
      "Select the 'Check-out' tab.",
      "Choose your hotel location and estimated departure time.",
      "Rate your stay experience and leave any optional feedback.",
      "Submit check-out. You are all set to depart without queueing!",
    ],
    tip: "Standard check-out is by 11:00 AM. Late check-out can be requested with the front desk if available.",
  },
  {
    id: "hotel-wifi",
    category: "hotel",
    categoryLabel: "Hotel & weB&B",
    title: "Connecting to hotel Wi-Fi & Internet",
    icon: "wifi",
    badge: "Free Wi-Fi",
    readTime: "1 min read",
    summary: "Enjoy fast, complimentary high-speed Wi-Fi throughout all rooms and guest spaces.",
    actionPath: null,
    actionLabel: null,
    steps: [
      "Open the Wi-Fi settings on your phone, tablet, or laptop.",
      "Select the network named 'weB&B-Guest' or 'Highland-Guest'.",
      "A captive login portal will automatically open.",
      "Enter your room number and your surname as stated on your booking reservation.",
      "Accept terms of service and tap 'Connect'. You are now online with unlimited high-speed internet!",
    ],
    tip: "Need assistance with streaming sticks or gaming consoles? Contact guest services from reception for MAC address whitelisting.",
  },

  // --- HIREWARDS ---
  {
    id: "rewards-qr-code",
    category: "rewards",
    categoryLabel: 'HiRewards',
    title: "Accessing your Member QR & Barcode",
    icon: "qr_code_2",
    badge: "Must Know",
    readTime: "1 min read",
    summary: "Present your digital membership code at any till to collect points and unlock perks.",
    actionPath: "/hirewards",
    actionLabel: "View my code",
    steps: [
      "Tap 'HiRewards' on the navigation bar, or check the 'Your Code' widget on your Home dashboard.",
      "Your personalized QR code and alphanumeric membership number are displayed.",
      "Show your screen to the cashier or server at any Highland Cafe or weB&B till.",
      "The cashier scans your code to automatically apply your member discounts and credit your points balance.",
    ],
    tip: "Your membership code works completely offline! You do not need internet access to display and scan your code.",
  },
  {
    id: "rewards-tiers-points",
    category: "rewards",
    categoryLabel: 'HiRewards',
    title: "How points & membership tiers work",
    icon: "stars",
    badge: "Perks",
    readTime: "2 min read",
    summary: "Earn points on every pound spent and climb from Bronze to Diamond tiers.",
    actionPath: "/hirewards",
    actionLabel: "Check tier progress",
    steps: [
      "Every time you dine at The Highland Cafe, sip at CafeFiesta, or stay at weB&B, you earn loyalty points.",
      "Track your current point balance and tier progress bar in the HiRewards section.",
      "Tier Levels:",
      "• Bronze: Standard tier, earn 5 points per £1 spent.",
      "• Silver (500 pts): 10% off hot drinks, priority breakfast seating.",
      "• Gold (1,500 pts): 15% off dining, room upgrades when available.",
      "• Platinum (3,000 pts): 20% off all venues, complimentary late checkout, seasonal gifts.",
      "Points update immediately following transaction completion.",
    ],
    tip: "Look out for double-points weekends announced on your Home dashboard banners!",
  },
  {
    id: "rewards-vouchers",
    category: "rewards",
    categoryLabel: 'HiRewards',
    title: "Redeeming discount vouchers & offers",
    icon: "redeem",
    badge: "Savings",
    readTime: "1 min read",
    summary: "Redeem active food coupons, drink vouchers, and hotel stay discounts.",
    actionPath: "/hirewards",
    actionLabel: "Browse offers",
    steps: [
      "Open the 'HiRewards' page from the navigation rail.",
      "Scroll down to 'Offers & Vouchers'.",
      "Browse through active discounts, meal vouchers, and seasonal promotional coupons.",
      "Tap on any voucher to view redemption details, terms, and expiry date.",
      "Show the voucher code to your server or apply it during checkout.",
    ],
    tip: "Vouchers refresh on the 1st of every month, so check back regularly for new offers.",
  },

  // --- ACCOUNT & SYNC ---
  {
    id: "account-setup-verify",
    category: "account",
    categoryLabel: "Account & Sync",
    title: "Setting up & verifying your HiAccount",
    icon: "mark_email_unread",
    badge: "Security",
    readTime: "1 min read",
    summary: "Verify your email to activate full cloud features, rewards sync, and order history.",
    actionPath: "/profile",
    actionLabel: "Go to profile",
    steps: [
      "Upon signing up, HiOSMobile sends an automated verification link to your registered email address.",
      "Check your email inbox (and spam folder if not immediately visible).",
      "Click the verification link to confirm your email address.",
      "Return to HiOSMobile. Your account status will update to verified, unlocking all features.",
    ],
    tip: "If you have not received the verification email, check that your email address was spelt correctly on the signup screen.",
  },
  {
    id: "account-profile-avatar",
    category: "account",
    categoryLabel: "Account & Sync",
    title: "Customizing your profile photo & name",
    icon: "badge",
    badge: "Personalise",
    readTime: "1 min read",
    summary: "Update your display name and change your avatar picture with easy cropping.",
    actionPath: "/profile",
    actionLabel: "Edit profile",
    steps: [
      "Go to 'Profile' via the navigation rail or user menu.",
      "Tap on your avatar photo or the pencil icon to upload a new picture from your device.",
      "Use the built-in image cropper to adjust framing and positioning perfectly.",
      "Tap save to upload and update your profile photo across HiOSMobile.",
      "To change your display name, head to Settings -> Account -> 'Change name'.",
    ],
    tip: "Square images with good lighting produce the crispest profile avatars.",
  },
  {
    id: "account-cloud-sync",
    category: "account",
    categoryLabel: "Account & Sync",
    title: "Backing up & syncing your settings",
    icon: "cloud_sync",
    badge: "Cloud",
    readTime: "1 min read",
    summary: "Keep your customized dashboard layout, theme choices, and preferences synced.",
    actionPath: "/settings/sync",
    actionLabel: "Open sync settings",
    steps: [
      "Navigate to 'Settings' and select 'Backup and sync'.",
      "Ensure Cloud Sync is enabled for your verified HiAccount.",
      "Your custom dashboard tile arrangement, theme colors, and preferences sync seamlessly with the cloud.",
      "When logging in on a new phone, tablet, or browser, your setup restores automatically.",
    ],
    tip: "You can manually trigger a sync anytime after customizing your dashboard.",
  },
  {
    id: "account-change-password",
    category: "account",
    categoryLabel: "Account & Sync",
    title: "Changing your password & account safety",
    icon: "password",
    badge: "Security",
    readTime: "1 min read",
    summary: "Keep your account safe by updating your password periodically.",
    actionPath: "/settings",
    actionLabel: "Open settings",
    steps: [
      "Navigate to 'Settings' from the top bar or side navigation.",
      "Under the Account card, tap 'Change password'.",
      "Enter your current password to verify your identity.",
      "Enter your new secure password and confirm.",
      "Tap 'Update Password'. Your credentials will update immediately.",
    ],
    tip: "If you ever forget your password while logged out, use the 'Forgot Password?' link on the login screen.",
  },

  // --- THEMES & CUSTOMISATION ---
  {
    id: "custom-dashboard-widgets",
    category: "customisation",
    categoryLabel: "Themes & Access",
    title: "Personalising your home dashboard",
    icon: "dashboard_customize",
    badge: "Features",
    readTime: "2 min read",
    summary: "Personalize your home screen with custom widgets, weather, calendar, and quick links.",
    actionPath: "/",
    actionLabel: "Go to dashboard",
    steps: [
      "Go to your Home screen by tapping the home icon on the navigation rail.",
      "Tap the floating action button (FAB) or the edit pencil icon at the bottom.",
      "Tile cards will enter customization mode.",
      "Tap '+' to add widgets: Weather conditions, Calendar/Schedule, Rewards Code, Progress Bar, or Quick Actions.",
      "Tap the trash/remove icon on any widget you wish to hide.",
      "Tap 'Done Editing' to save your customized layout.",
    ],
    tip: "Your dashboard layout automatically backs up to your account when cloud sync is enabled.",
  },
  {
    id: "custom-themes-colors",
    category: "customisation",
    categoryLabel: "Themes & Access",
    title: "Switching themes & accent colors",
    icon: "palette",
    badge: "Style",
    readTime: "1 min read",
    summary: "Tailor HiOSMobile with expressive Material You accents, dark mode, and glass acrylic.",
    actionPath: "/settings/appearance",
    actionLabel: "Appearance settings",
    steps: [
      "Open 'Settings' and choose 'Appearance'.",
      "Choose your Theme Mode: Dark (deep contrast), Light (crisp white), or Auto (matches your device system).",
      "Select your favourite Accent Color: Metro Cyan, Windows Phone Blue, Emerald Green, Royal Purple, Crimson Red, or Warm Gold.",
      "Toggle Acrylic Glass effects for translucent frosted glass styling.",
      "All changes apply instantly across the entire application.",
    ],
    tip: "Dark mode saves battery life on OLED displays while reducing eye fatigue in low-light environments.",
  },
  {
    id: "custom-accessibility",
    category: "customisation",
    categoryLabel: "Themes & Access",
    title: "Accessibility & High Contrast mode",
    icon: "accessibility",
    badge: "A11y",
    readTime: "1 min read",
    summary: "Adjust display scaling, high contrast borders, and motion settings for maximum comfort.",
    actionPath: "/settings/accessibility",
    actionLabel: "Accessibility settings",
    steps: [
      "Navigate to 'Settings' and select 'Ease of access'.",
      "Toggle 'High Contrast Mode' for prominent outlines and maximized text legibility.",
      "Adjust text sizing if you prefer larger, more comfortable typography.",
      "Toggle animation preferences to ensure smooth comfortable transitions.",
      "Your accessibility settings persist across sessions.",
    ],
    tip: "High Contrast mode is designed to meet strict WCAG AAA readability standards.",
  },

  // --- FAQS & SUPPORT ---
  {
    id: "faq-wifi-details",
    category: "faq",
    categoryLabel: "FAQs & Support",
    title: "Is Wi-Fi free and how fast is it?",
    icon: "wifi",
    badge: "FAQ",
    readTime: "1 min read",
    summary: "Details regarding guest internet speed, security, and coverage.",
    actionPath: null,
    actionLabel: null,
    steps: [
      "Yes, 100% complimentary high-speed Wi-Fi is provided to all guests, visitors, and diners.",
      "Coverage spans all hotel rooms, suites, restaurants, cafes, and outdoor patio spaces.",
      "Speeds typically exceed 100 Mbps, making it ideal for 4K streaming, remote work, and video conferencing.",
      "To connect, choose 'weB&B-Guest' or 'Highland-Guest' and complete the brief captive login screen.",
    ],
    tip: "No pre-shared router password is required; the browser splash screen handles authentication.",
  },
  {
    id: "faq-booking-changes",
    category: "faq",
    categoryLabel: "FAQs & Support",
    title: "How do I cancel or modify a booking?",
    icon: "edit_calendar",
    badge: "FAQ",
    readTime: "1 min read",
    summary: "Policies and steps for modifying restaurant tables or hotel room bookings.",
    actionPath: "/restaurant",
    actionLabel: "View restaurant activity",
    steps: [
      "For Table Bookings: Navigate to Restaurant -> My Activity. Locate your active reservation and tap 'Modify' or 'Cancel'. Table cancellations are free up to 1 hour prior to booking.",
      "For Hotel Rooms: Navigate to Hotel -> Activity or speak directly with the concierge desk. Free cancellation is available up to 48 hours before scheduled check-in date.",
      "If you need immediate assistance modifying a same-day booking, contact our reservations team via feedback or reception.",
    ],
    tip: "Points spent or earned on cancelled bookings are automatically recalculated.",
  },
  {
    id: "faq-feedback-support",
    category: "faq",
    categoryLabel: "FAQs & Support",
    title: "How to contact support or report an issue",
    icon: "support_agent",
    badge: "Support",
    readTime: "1 min read",
    summary: "Get in touch with the HiOSMobile customer experience and tech team.",
    actionPath: "/help/feedback",
    actionLabel: "Send feedback",
    steps: [
      "For app bugs, feedback, or suggestions: tap 'Send Feedback' to open our direct form.",
      "Fill in your feedback category (Bug, Feature Request, Compliment, or Question).",
      "Describe the issue or feedback and submit.",
      "For urgent hotel or dining matters, please visit our front desk or speak with the duty manager in person.",
    ],
    tip: "Our engineering team reviews all user feedback submissions and rolls out fixes in regular updates!",
  },
];

const CATEGORIES = [
  { id: "all", label: "All Guides" },
  { id: "dining", label: "Dining & Cafe" },
  { id: "hotel", label: "Hotel & weB&B" },
  { id: "rewards", label: 'HiRewards' },
  { id: "account", label: "Account & Sync" },
  { id: "customisation", label: "Themes & Access" },
  { id: "faq", label: "FAQs & Support" },
];

export default function NewHelpCenter() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedArticle, setSelectedArticle] = useState(null);

  // Smart search helper that handles hyphens, punctuation and spaces
  const normalize = (str) => (str || "").toLowerCase().replace(/[-\s_]/g, "");

  // Safe filter logic with null/undefined guards and smart normalization
  const filteredArticles = useMemo(() => {
    return HELP_ARTICLES.filter((article) => {
      // Category check
      const matchesCategory =
        activeCategory === "all" || article.category === activeCategory;
      if (!matchesCategory) return false;

      // Search query check
      if (!searchQuery || !searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase().trim();
      const normQ = normalize(searchQuery);

      const rawMatch =
        (article.title || "").toLowerCase().includes(q) ||
        (article.summary || "").toLowerCase().includes(q) ||
        (article.categoryLabel || "").toLowerCase().includes(q) ||
        (Array.isArray(article.steps) &&
          article.steps.some((step) => (step || "").toLowerCase().includes(q))) ||
        (article.tip && (article.tip || "").toLowerCase().includes(q));

      if (rawMatch) return true;

      // Normalized match (e.g. "wifi" matching "Wi-Fi", "darkmode" matching "dark mode")
      return (
        normalize(article.title).includes(normQ) ||
        normalize(article.summary).includes(normQ) ||
        normalize(article.categoryLabel).includes(normQ) ||
        (Array.isArray(article.steps) &&
          article.steps.some((step) => normalize(step).includes(normQ))) ||
        (article.tip && normalize(article.tip).includes(normQ))
      );
    });
  }, [activeCategory, searchQuery]);

  return (
    <>
      <main className="container mt-4 mb-5">
        {/* ROW 1: Page Header with joinTop */}
        <Row>
          <Col size={12}>
            <PageHeader
              title="Help"
              subtitle="Choose a help article from below"
              className="joinTop pb-3 metro-anim-list-item delay-1"
            />
          </Col>
        </Row>

        {/* ROW 2: Search Bar & Category Navigation Card with joinMiddle */}
        <Row>
          <Col size={12}>
            <Card className="joinMiddle metro-anim-list-item delay-2" bodyClass="p-3">
              {/* Search Bar Input */}
              <div style={{ position: "relative", marginBottom: "12px" }}>
                <TextInput
                  className="full"
                  type="text"
                  placeholder="Search help topics, guides, FAQs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    paddingLeft: "46px",
                    paddingRight: searchQuery ? "40px" : "16px",
                    height: "48px",
                    fontSize: "1rem",
                  }}
                />
                <span
                  className="material-symbols-rounded"
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    fontSize: "22px",
                    color: "var(--primary)",
                    pointerEvents: "none",
                  }}
                >
                  search
                </span>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "transparent",
                      border: "none",
                      color: "var(--onBackground)",
                      opacity: 0.7,
                      cursor: "pointer",
                      padding: "4px",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <span
                      className="material-symbols-rounded"
                      style={{ fontSize: "20px" }}
                    >
                      close
                    </span>
                  </button>
                )}
              </div>

              {/* Category Segmented Tabs */}
              <SubNavPills
                tabs={CATEGORIES}
                activeTab={activeCategory}
                setActiveTab={(tab) => {
                  setActiveCategory(tab);
                }}
              />
            </Card>
          </Col>
        </Row>

        {/* Search Results Summary Banner if searching */}
        {searchQuery.trim() !== "" && (
          <Row className="mb-1">
            <Col size={12}>
              <div
                className="d-flex align-items-center justify-content-between px-3 py-2 metro-anim-list-item delay-2"
                style={{
                  backgroundColor: "color-mix(in srgb, var(--surface) 35%, transparent)",
                  borderRadius: "6px",
                  fontSize: "0.95rem",
                  marginBottom: "3px",
                  border: "0.5px solid var(--secondary)",
                }}
              >
                <span>
                  Found <b>{filteredArticles.length}</b> {filteredArticles.length === 1 ? "guide" : "guides"} matching "<b>{searchQuery}</b>"
                </span>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--primary)",
                    fontWeight: 600,
                    cursor: "pointer",
                    padding: "2px 8px",
                  }}
                >
                  Clear search
                </button>
              </div>
            </Col>
          </Row>
        )}

        {/* CONDITIONAL RENDERING: Search or Category Filtered Results */}
        {searchQuery.trim() !== "" || activeCategory !== "all" ? (
          <Row className="g-1" key={`filtered-${activeCategory}-${searchQuery}`}>
            {filteredArticles.length > 0 ? (
              <>
                {/* Left Column for Filtered Results */}
                <Col size={12} md={6}>
                  {filteredArticles
                    .filter((_, idx) => idx % 2 === 0)
                    .map((article, colIdx, arr) => {
                      const isTop = colIdx === 0;
                      const isBottom = colIdx === arr.length - 1;
                      const joinClass = isBottom
                        ? "joinBottomLeft"
                        : isTop
                        ? "joinMiddle"
                        : "joinMiddle";
                      const delayNum = Math.min(colIdx + 3, 7);

                      return (
                        <Card
                          key={article.id}
                          title={article.title}
                          className={`${joinClass} metro-anim-list-item delay-${delayNum}`}
                        >
                          <InfoBubble
                            icon={article.icon}
                            title={`${article.categoryLabel} • ${article.readTime}`}
                            className="joinTop"
                          >
                            {article.summary}
                          </InfoBubble>

                          {article.actionPath ? (
                            <>
                              <MenuActionBtn
                                icon="menu_book"
                                text="Read step-by-step guide"
                                className="joinMiddle"
                                onClick={() => setSelectedArticle(article)}
                              />
                              <MenuActionBtn
                                icon="arrow_forward"
                                text={article.actionLabel}
                                className="joinBottom"
                                onClick={() => navigate(article.actionPath)}
                              />
                            </>
                          ) : (
                            <MenuActionBtn
                              icon="menu_book"
                              text="Read step-by-step guide"
                              className="joinBottom"
                              onClick={() => setSelectedArticle(article)}
                            />
                          )}
                        </Card>
                      );
                    })}
                </Col>

                {/* Right Column for Filtered Results */}
                <Col size={12} md={6}>
                  {filteredArticles
                    .filter((_, idx) => idx % 2 !== 0)
                    .map((article, colIdx, arr) => {
                      const isTop = colIdx === 0;
                      const isBottom = colIdx === arr.length - 1;
                      const joinClass = isTop
                        ? "rightColJoinTop"
                        : isBottom
                        ? "joinBottomRight-mobile"
                        : "joinMiddle";
                      const delayNum = Math.min(colIdx + 4, 7);

                      return (
                        <Card
                          key={article.id}
                          title={article.title}
                          className={`${joinClass} metro-anim-list-item delay-${delayNum}`}
                        >
                          <InfoBubble
                            icon={article.icon}
                            title={`${article.categoryLabel} • ${article.readTime}`}
                            className="joinTop"
                          >
                            {article.summary}
                          </InfoBubble>

                          {article.actionPath ? (
                            <>
                              <MenuActionBtn
                                icon="menu_book"
                                text="Read step-by-step guide"
                                className="joinMiddle"
                                onClick={() => setSelectedArticle(article)}
                              />
                              <MenuActionBtn
                                icon="arrow_forward"
                                text={article.actionLabel}
                                className="joinBottom"
                                onClick={() => navigate(article.actionPath)}
                              />
                            </>
                          ) : (
                            <MenuActionBtn
                              icon="menu_book"
                              text="Read step-by-step guide"
                              className="joinBottom"
                              onClick={() => setSelectedArticle(article)}
                            />
                          )}
                        </Card>
                      );
                    })}
                </Col>
              </>
            ) : (
              <Col size={12}>
                <Card className="joinBottom metro-anim-list-item delay-3">
                  <InfoBubble
                    icon="search_off"
                    title="No help articles found"
                    className="joinTop"
                  >
                    No help topics matched your search for{" "}
                    <b>"{searchQuery}"</b>. Try searching with different
                    keywords, or choose another category from the tabs above.
                  </InfoBubble>
                  <MenuActionBtn
                    icon="refresh"
                    text="Clear search and show all guides"
                    className="joinBottom"
                    onClick={() => {
                      setSearchQuery("");
                      setActiveCategory("all");
                    }}
                  />
                </Card>
              </Col>
            )}
          </Row>
        ) : (
          /* ALL CATEGORIES HUB VIEW (2-Column Handcrafted Grid with Flawless Joins) */
          <Row className="g-1" key="all-categories-view">
            {/* LEFT COLUMN */}
            <Col size={12} md={6}>
              {/* Card 1: Dining & Cafe */}
              <Card
                title="Dining & The Highland Cafe"
                className="joinMiddle metro-anim-list-item delay-3"
              >
                <MenuActionBtn
                  icon="restaurant"
                  text="Booking a table at HiCafe"
                  className="joinTop"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find((a) => a.id === "dining-book-table"),
                    )
                  }
                />
                <MenuActionBtn
                  icon="room_service"
                  text="Ordering food to table"
                  className="joinMiddle"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find((a) => a.id === "dining-order-food"),
                    )
                  }
                />
                <MenuActionBtn
                  icon="local_cafe"
                  text="CafeFiesta coffee & drinks"
                  className="joinMiddle"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find((a) => a.id === "dining-cafefiesta"),
                    )
                  }
                />
                <MenuActionBtn
                  icon="egg_alt"
                  text='Breakfast check-in'
                  className="joinMiddle"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find(
                        (a) => a.id === "dining-breakfast-checkin",
                      ),
                    )
                  }
                />
                <InfoBubble
                  icon="tips_and_updates"
                  title="Culinary Excellence"
                  className="joinBottom"
                >
                  Explore menus, book tables, or check-in for morning breakfast
                  with zero hassle.
                </InfoBubble>
              </Card>

              {/* Card 2: Hotel & weB&B */}
              <Card
                title="Hotel & weB&B Stays"
                className="joinMiddle metro-anim-list-item delay-4"
              >
                <MenuActionBtn
                  icon="bed"
                  text="Booking a room at weB&B"
                  className="joinTop"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find((a) => a.id === "hotel-book-room"),
                    )
                  }
                />
                <MenuActionBtn
                  icon="done_all"
                  text="Digital check-in upon arrival"
                  className="joinMiddle"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find((a) => a.id === "hotel-checkin"),
                    )
                  }
                />
                <MenuActionBtn
                  icon="logout"
                  text="Express digital check-out"
                  className="joinMiddle"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find((a) => a.id === "hotel-checkout"),
                    )
                  }
                />
                <InfoBubble
                  icon="hotel"
                  title="Seamless Stay"
                  className="joinBottom"
                >
                  Manage your stay from arrival to departure right on your phone.
                </InfoBubble>
              </Card>

              {/* Card 3: HiRewards (Bottom of Left Column: joinBottomLeft) */}
              <Card
                title="HiRewards Loyalty"
                className="joinBottomLeft metro-anim-list-item delay-5"
              >
                <MenuActionBtn
                  icon="qr_code_2"
                  text="Your Member QR & Barcode"
                  className="joinTop"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find((a) => a.id === "rewards-qr-code"),
                    )
                  }
                />
                <MenuActionBtn
                  icon="stars"
                  text="Points & membership tiers"
                  className="joinMiddle"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find(
                        (a) => a.id === "rewards-tiers-points",
                      ),
                    )
                  }
                />
                <MenuActionBtn
                  icon="redeem"
                  text="Redeeming vouchers & offers"
                  className="joinMiddle"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find((a) => a.id === "rewards-vouchers"),
                    )
                  }
                />
                <InfoBubble
                  icon="card_membership"
                  title="Earn Everywhere"
                  className="joinBottom"
                >
                  Scan your member code at any till to accumulate points towards
                  discounts and perks.
                </InfoBubble>
              </Card>
            </Col>

            {/* RIGHT COLUMN */}
            <Col size={12} md={6}>
              {/* Card 1: Account & Sync (Top of Right Column: rightColJoinTop) */}
              <Card
                title="HiAccount & Cloud Sync"
                className="rightColJoinTop metro-anim-list-item delay-4"
              >
                <MenuActionBtn
                  icon="mark_email_unread"
                  text="Verify email & setup account"
                  className="joinTop"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find(
                        (a) => a.id === "account-setup-verify",
                      ),
                    )
                  }
                />
                <MenuActionBtn
                  icon="badge"
                  text="Customise avatar & profile"
                  className="joinMiddle"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find(
                        (a) => a.id === "account-profile-avatar",
                      ),
                    )
                  }
                />
                <MenuActionBtn
                  icon="cloud_sync"
                  text="Cloud backup & settings sync"
                  className="joinMiddle"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find((a) => a.id === "account-cloud-sync"),
                    )
                  }
                />
                <MenuActionBtn
                  icon="password"
                  text="Password & account security"
                  className="joinMiddle"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find(
                        (a) => a.id === "account-change-password",
                      ),
                    )
                  }
                />
                <InfoBubble
                  icon="security"
                  title="Secure & Connected"
                  className="joinBottom"
                >
                  Your profile and customized preferences automatically stay
                  safe in the cloud.
                </InfoBubble>
              </Card>

              {/* Card 2: Customisation & Themes */}
              <Card
                title="Themes & Accessibility"
                className="joinMiddle metro-anim-list-item delay-5"
              >
                <MenuActionBtn
                  icon="dashboard_customize"
                  text="Personalising dashboard widgets"
                  className="joinTop"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find(
                        (a) => a.id === "custom-dashboard-widgets",
                      ),
                    )
                  }
                />
                <MenuActionBtn
                  icon="palette"
                  text="Theme colors & dark mode"
                  className="joinMiddle"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find((a) => a.id === "custom-themes-colors"),
                    )
                  }
                />
                <MenuActionBtn
                  icon="accessibility"
                  text="Accessibility & high contrast"
                  className="joinMiddle"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find((a) => a.id === "custom-accessibility"),
                    )
                  }
                />
                <InfoBubble
                  icon="tune"
                  title="Make It Yours"
                  className="joinBottom"
                >
                  Customize accent colors, glass blur effects, contrast levels,
                  and home screen widgets.
                </InfoBubble>
              </Card>

              {/* Card 3: Frequently Asked Questions (Bottom of Right Column: joinBottomRight-mobile) */}
              <Card
                title="Frequently Asked Questions"
                className="joinBottomRight-mobile metro-anim-list-item delay-6"
              >
                <MenuActionBtn
                  icon="wifi"
                  text="Free hotel Wi-Fi instructions"
                  className="joinTop"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find((a) => a.id === "faq-wifi-details"),
                    )
                  }
                />
                <MenuActionBtn
                  icon="edit_calendar"
                  text="Modifying or cancelling a booking"
                  className="joinMiddle"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find((a) => a.id === "faq-booking-changes"),
                    )
                  }
                />
                <MenuActionBtn
                  icon="support_agent"
                  text="Customer support & feedback"
                  className="joinMiddle"
                  onClick={() =>
                    setSelectedArticle(
                      HELP_ARTICLES.find(
                        (a) => a.id === "faq-feedback-support",
                      ),
                    )
                  }
                />
                <InfoBubble
                  icon="help_outline"
                  title="Quick Help"
                  className="joinBottom"
                >
                  Find instant answers to common questions about reservations,
                  amenities, and support.
                </InfoBubble>
              </Card>
            </Col>
          </Row>
        )}

        {/* ROW 4: Support & Assistance Footer Card (full) */}
        <Row className="mt-1">
          <Col size={12}>
            <Card
              title="Still need assistance?"
              className="full metro-anim-list-item delay-7"
            >
              <MenuActionBtn
                icon="feedback"
                text="Send feedback or report a bug"
                className="joinTop"
                onClick={() => navigate("/help/feedback")}
              />
              <MenuActionBtn
                icon="history"
                text="View legacy help center"
                className="joinBottom"
                onClick={() => navigate("/help/legacy")}
              />
            </Card>
          </Col>
        </Row>
      </main>

      {/* METRO MODAL FOR DETAILED STEP-BY-STEP ARTICLE */}
      <Modal
        isOpen={!!selectedArticle}
        onClose={() => setSelectedArticle(null)}
        appName="HiOSMobile Help"
        title={selectedArticle?.title}
        color="var(--primary)"
      >
        {selectedArticle && (
          <div className="text-start">
            <InfoBubble
              icon={selectedArticle.icon}
              title={`${selectedArticle.categoryLabel} • ${selectedArticle.readTime}`}
              className="joinTop mb-2"
            >
              {selectedArticle.summary}
            </InfoBubble>

            <h5
              style={{
                fontSize: "1.1rem",
                fontWeight: 600,
                marginTop: "16px",
                marginBottom: "8px",
                color: "var(--primary)",
              }}
            >
              Step-by-step instructions:
            </h5>

            <ol
              style={{
                paddingLeft: "20px",
                marginBottom: "16px",
                lineHeight: "1.6",
                fontSize: "1rem",
              }}
            >
              {selectedArticle.steps.map((step, idx) => (
                <li key={idx} style={{ marginBottom: "8px" }}>
                  {step}
                </li>
              ))}
            </ol>

            {selectedArticle.tip && (
              <InfoBubble
                icon="lightbulb"
                title="Pro Tip"
                className="joinMiddle mb-3"
              >
                {selectedArticle.tip}
              </InfoBubble>
            )}

            <div className="mt-3">
              {selectedArticle.actionPath ? (
                <>
                  <MenuActionBtn
                    icon="arrow_forward"
                    text={selectedArticle.actionLabel}
                    className="joinTop"
                    onClick={() => {
                      const path = selectedArticle.actionPath;
                      setSelectedArticle(null);
                      navigate(path);
                    }}
                  />
                  <MenuActionBtn
                    icon="close"
                    text="Close guide"
                    className="joinBottom"
                    onClick={() => setSelectedArticle(null)}
                  />
                </>
              ) : (
                <MenuActionBtn
                  icon="close"
                  text="Close guide"
                  className="full"
                  onClick={() => setSelectedArticle(null)}
                />
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
