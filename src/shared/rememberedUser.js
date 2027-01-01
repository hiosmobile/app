// Who was signed in last time, so the app can open before Firebase has checked
// the account online. It only holds what pages show. Firebase keeps the real
// sign-in, and the database never answers until it has been checked.
const KEY = "hiosLastUser";

export function rememberUser(user) {
  try {
    if (!user?.emailVerified) {
      localStorage.removeItem(KEY);
      return;
    }
    const { uid, email, displayName, photoURL, emailVerified } = user;
    localStorage.setItem(
      KEY,
      JSON.stringify({ uid, email, displayName, photoURL, emailVerified }),
    );
  } catch {
    // Storage is full or turned off, so it opens with the logo instead
  }
}

export function rememberedUser() {
  try {
    const user = JSON.parse(localStorage.getItem(KEY));
    return user?.uid && user.email && user.emailVerified ? user : null;
  } catch {
    return null;
  }
}
