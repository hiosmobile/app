/**
 * Translates Firebase Auth error codes into human-friendly error messages.
 * @param {Error|object|string} err - The error caught from Firebase Auth
 * @param {"signup"|"login"|"google"|"resetPassword"|"general"} context - The context where the error occurred
 * @returns {string} User-friendly error message
 */
export function getAuthErrorMessage(err, context = "general") {
  if (!err) return "An unexpected error occurred. Please try again.";

  if (typeof err === "string") return err;

  const code = err.code || "";

  switch (code) {
    // Duplicate / Conflicting Accounts
    case "auth/email-already-in-use":
      return "This email address is already registered. If you previously signed in with Google, please continue with Google, or log in.";
    case "auth/account-exists-with-different-credential":
    case "auth/credential-already-in-use":
      return "An account already exists with this email address using a different sign-in method (such as email & password). Please log in using that method instead.";

    // Invalid Credentials & Input
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/wrong-password":
      return "Incorrect password. Please try again or reset your password.";
    case "auth/weak-password":
      return "Password is too weak. Please use at least 6 characters.";
    case "auth/user-not-found":
      return "No account was found with this email address.";
    case "auth/invalid-credential":
      return "Invalid email or password. Please verify your details.";

    // Account State
    case "auth/user-disabled":
      return "This account has been disabled. Please contact support.";
    case "auth/too-many-requests":
      return "Access temporarily blocked due to too many failed attempts. Please try again later or reset your password.";

    // Popups / OAuth
    case "auth/popup-closed-by-user":
      return "Sign-in popup was closed before completing.";
    case "auth/cancelled-popup-request":
      return "Sign-in was cancelled.";
    case "auth/popup-blocked":
      return "Sign-in popup was blocked by your browser. Please allow popups for this site.";
    case "auth/unauthorized-domain":
      return "This app domain is not authorized for authentication in Firebase.";

    // Service & Network
    case "auth/operation-not-allowed":
      return "This sign-in method is currently not enabled in Firebase.";
    case "auth/network-request-failed":
      return "Network connection failed. Please check your internet connection and try again.";

    default:
      if (err.message && !err.message.includes("Firebase:")) {
        return err.message;
      }
      if (context === "signup") {
        return "Failed to create account. Please check your details and try again.";
      }
      if (context === "google") {
        return "Failed to sign in with Google. Please try again.";
      }
      if (context === "login") {
        return "Failed to log in. Please check your credentials.";
      }
      if (context === "resetPassword") {
        return "Failed to send reset link. Please ensure this email is registered.";
      }
      return "An authentication error occurred. Please try again.";
  }
}
