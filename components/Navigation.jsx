import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { doc, onSnapshot } from "firebase/firestore";
import { useAuth } from "../src/AuthContext";
import { db } from "../src/firebase";

const primaryNavItems = [
  { id: "home", path: "/", icon: "home", label: "home" },
  { id: "eat", path: "/restaurant", icon: "restaurant", label: "eat" },
  { id: "stay", path: "/hotelactivities", icon: "hotel", label: "stay" },
  { id: "rewards", path: "/hirewards", icon: "award_star", label: "rewards" },
];

const profileNavItem = {
  id: "more",
  path: "/profile",
  icon: "account_circle",
  label: "profile",
};

function useProfilePhoto() {
  const auth = useAuth();
  const currentUser = auth?.currentUser;
  const [firestorePhoto, setFirestorePhoto] = useState({ uid: null, src: null });
  const [failedSrc, setFailedSrc] = useState(null);

  useEffect(() => {
    if (!currentUser) return;

    const uid = currentUser.uid;
    const unsubscribe = onSnapshot(
      doc(db, "users", uid),
      (userDoc) => {
        const src = userDoc.exists() ? userDoc.data().photoString || null : null;
        setFirestorePhoto({ uid, src });
      },
      (err) => {
        console.error("Error listening to profile pic:", err);
      },
    );

    return () => unsubscribe();
  }, [currentUser]);

  const fallbackPhoto = currentUser?.photoURL
    ? currentUser.photoURL.includes("=s96-c")
      ? currentUser.photoURL.replace("=s96-c", "=s200-c")
      : currentUser.photoURL
    : null;

  const resolvedPhoto =
    currentUser && firestorePhoto.uid === currentUser.uid && firestorePhoto.src
      ? firestorePhoto.src
      : fallbackPhoto;

  const profilePic =
    resolvedPhoto && resolvedPhoto !== failedSrc ? resolvedPhoto : null;

  const handlePhotoError = () => {
    if (resolvedPhoto) setFailedSrc(resolvedPhoto);
  };

  return [profilePic, handlePhotoError];
}

export function BottomNav() {
  const lastScrollY = useRef(0);
  const ticking = useRef(false);
  const location = useLocation();
  const [profilePic, handlePhotoError] = useProfilePhoto();

  // 1. Reset scroll to the top & reveal nav whenever the route changes
  useEffect(() => {
    document.body.classList.remove("scroll-down");
    lastScrollY.current = 0;

    // Reset both window and your .main-content scroll container instantly
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const mainContent = document.querySelector(".main-content");
    if (mainContent) {
      mainContent.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [location.pathname]);

  // 2. Smooth, bounce-proof scroll direction listener
  useEffect(() => {
    const handleScroll = (e) => {
      if (window.innerWidth >= 600) {
        document.body.classList.remove("scroll-down");
        return;
      }

      const target = e.target;

      // Only listen to the main page scroller (.main-content) or the document itself
      const isMainScroller =
        target === document ||
        target === window ||
        (target instanceof Element && target.classList.contains("main-content"));

      if (!isMainScroller) return;

      if (!ticking.current) {
        window.requestAnimationFrame(() => {
          const scroller =
            target === document || target === window
              ? document.scrollingElement || document.documentElement
              : target;

          if (!scroller) {
            ticking.current = false;
            return;
          }

          const currentScrollY = scroller.scrollTop;
          const maxScrollY = scroller.scrollHeight - scroller.clientHeight;

          // Ignore iOS/Android rubber-band bounce at the top or bottom
          if (currentScrollY < 0 || (maxScrollY > 0 && currentScrollY > maxScrollY)) {
            ticking.current = false;
            return;
          }

          const delta = currentScrollY - lastScrollY.current;

          // Always show near the top of the page
          if (currentScrollY <= 30) {
            document.body.classList.remove("scroll-down");
          } else if (delta > 12 && currentScrollY > 60) {
            // Requires a deliberate 12px downward scroll past 60px to hide
            document.body.classList.add("scroll-down");
          } else if (delta < -10) {
            // Requires a 10px upward scroll to show
            document.body.classList.remove("scroll-down");
          }

          lastScrollY.current = currentScrollY;
          ticking.current = false;
        });

        ticking.current = true;
      }
    };

    window.addEventListener("scroll", handleScroll, {
      capture: true,
      passive: true,
    });
    return () =>
      window.removeEventListener("scroll", handleScroll, { capture: true });
  }, []);

  return (
    <div className="bottom-nav-dock">
      <nav className="bottom-nav" aria-label="Primary navigation">
        {primaryNavItems.map((item) => (
          <NavLink key={item.path} to={item.path} className="nav-item">
            {({ isActive }) => (
              <div className={isActive ? "activeIcon" : "inactiveIcon"}>
                <i className="material-symbols-rounded">{item.icon}</i>
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      <NavLink
        to={profileNavItem.path}
        className="bottom-nav bottom-nav-profile"
        aria-label={profileNavItem.label}
      >
        {({ isActive }) => (
          <div
            className={`profile-nav-inner ${isActive ? "activeIcon" : "inactiveIcon"} ${
              profilePic ? "has-avatar" : ""
            }`}
          >
            {profilePic ? (
              <img
                src={profilePic}
                alt={profileNavItem.label}
                className="bottom-nav-avatar"
                onError={handlePhotoError}
              />
            ) : (
              <i className="material-symbols-rounded">{profileNavItem.icon}</i>
            )}
          </div>
        )}
      </NavLink>
    </div>
  );
}

export function SideRail() {
  const [profilePic, handlePhotoError] = useProfilePhoto();

  return (
    <div className="side-rail-dock">
      {/*Desktop top navigation*/}
      <nav className="side-rail" aria-label="Primary navigation">
        <ul>
          {primaryNavItems.map((item) => (
            <li key={`top-${item.path}`}>
              <NavLink to={item.path}>
                <span className="material-symbols-rounded">{item.icon}</span>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <NavLink
        to={profileNavItem.path}
        className="side-rail side-rail-profile"
        aria-label={profileNavItem.label}
        title={profileNavItem.label}
      >
        {({ isActive }) => (
          <div
            className={`profile-nav-inner ${isActive ? "activeIcon" : "inactiveIcon"} ${
              profilePic ? "has-avatar" : ""
            }`}
          >
            {profilePic ? (
              <img
                src={profilePic}
                alt={profileNavItem.label}
                className="bottom-nav-avatar"
                onError={handlePhotoError}
              />
            ) : (
              <i className="material-symbols-rounded">{profileNavItem.icon}</i>
            )}
          </div>
        )}
      </NavLink>
    </div>
  );
}
