import React, { createContext, useContext, useEffect, useState } from "react";
import { auth } from "./firebase";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
  sendPasswordResetEmail,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential,
} from "firebase/auth";

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [, setRefreshes] = useState(0);

  const googleProvider = new GoogleAuthProvider();

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  async function loginWithGoogle() {
    if (window.flutter_inappwebview) {
      try {
        const res = await window.flutter_inappwebview.callHandler("nativeGoogleSignIn");
        if (res?.success && res?.idToken) {
          const credential = GoogleAuthProvider.credential(res.idToken);
          return await signInWithCredential(auth, credential);
        }
        throw new Error(res?.error || "Google Sign-In failed.");
      } catch (error) {
        console.error("Native Google Sign-In Error:", error);
        throw error;
      }
    } else {
      return signInWithPopup(auth, googleProvider);
    }
  }

  async function signup(email, password, name) {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    await updateProfile(userCredential.user, {
      displayName: name,
    });

    await sendEmailVerification(userCredential.user);

    return userCredential;
  }

  // Firebase updates the same user object in place, so React has to be told
  async function refreshUser() {
    await auth.currentUser.reload();
    const verified = auth.currentUser.emailVerified;
    if (verified) await auth.currentUser.getIdToken(true);
    setRefreshes((count) => count + 1);
    return verified;
  }

  function resendVerification() {
    return sendEmailVerification(auth.currentUser);
  }

  function logout() {
    return signOut(auth);
  }

  function changePassword(newPassword) {
    return updatePassword(auth.currentUser, newPassword);
  }

  function resetPassword(email) {
    return sendPasswordResetEmail(auth, email);
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    login,
    loginWithGoogle,
    signup,
    logout,
    refreshUser,
    resendVerification,
    changePassword,
    resetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
