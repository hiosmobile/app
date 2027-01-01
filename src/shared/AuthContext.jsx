import React, { createContext, useContext, useEffect, useState } from "react";
import { auth } from "./firebase";
import { rememberedUser, rememberUser } from "./rememberedUser";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
  deleteUser,
  reauthenticateWithCredential,
  EmailAuthProvider,
  sendPasswordResetEmail,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}

// Firebase's own user, for changing the account. `currentUser` can be the
// remembered one for a moment after opening.
async function checkedUser() {
  await auth.authStateReady();
  if (!auth.currentUser) throw new Error("Not signed in any more");
  return auth.currentUser;
}

async function confirmPassword(password) {
  const user = await checkedUser();
  const credential = EmailAuthProvider.credential(user.email, password);
  await reauthenticateWithCredential(user, credential);
  return user;
}

async function changePassword(oldPassword, newPassword) {
  await updatePassword(await confirmPassword(oldPassword), newPassword);
}

async function deleteAccount(password) {
  await deleteUser(await confirmPassword(password));
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(rememberedUser);
  const [loading, setLoading] = useState(!currentUser);
  const [, setRefreshes] = useState(0);

  const googleProvider = new GoogleAuthProvider();

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  function loginWithGoogle() {
    return signInWithPopup(auth, googleProvider);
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
    rememberUser(auth.currentUser);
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

  async function changeName(name) {
    const user = await checkedUser();
    await updateProfile(user, { displayName: name });
    rememberUser(user);
    setRefreshes((count) => count + 1);
  }

  function resetPassword(email) {
    return sendPasswordResetEmail(auth, email);
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      rememberUser(user);
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    loading,
    login,
    loginWithGoogle,
    signup,
    logout,
    refreshUser,
    resendVerification,
    changeName,
    changePassword,
    deleteAccount,
    resetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
