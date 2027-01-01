import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import * as firebase from "firebase/auth";
import { AuthProvider, useAuth } from "./AuthContext";

vi.mock("./firebase", () => ({
  auth: { currentUser: null, authStateReady: async () => {} },
}));
vi.mock("firebase/auth", () => ({
  onAuthStateChanged: vi.fn(() => () => {}),
  updateProfile: vi.fn(async (user, { displayName }) => {
    user.displayName = displayName;
  }),
  updatePassword: vi.fn(),
  deleteUser: vi.fn(),
  reauthenticateWithCredential: vi.fn(),
  EmailAuthProvider: { credential: (email, password) => ({ email, password }) },
  GoogleAuthProvider: class {},
}));

const { auth } = await import("./firebase");
const USER = { uid: "a", email: "a@example.test", displayName: "Ann", photoURL: null, emailVerified: true };
const saved = () => JSON.parse(localStorage.getItem("hiosLastUser"));
let seen, root;

const Page = () => {
  seen = useAuth();
  return null;
};

// Opens the app, then `answer` is Firebase finishing its check
async function open() {
  root = createRoot(document.createElement("div"));
  await act(async () => root.render(createElement(AuthProvider, null, createElement(Page))));
  const tell = firebase.onAuthStateChanged.mock.lastCall[1];
  return (user) =>
    act(async () => {
      auth.currentUser = user;
      tell(user);
    });
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  localStorage.clear();
  auth.currentUser = null;
  vi.clearAllMocks();
});
afterEach(() => act(async () => root.unmount()));

it("waits for Firebase the first time, then remembers who it was", async () => {
  const answer = await open();
  expect(seen).toMatchObject({ currentUser: null, loading: true });
  await answer({ ...USER, secretToken: "x" });
  expect(seen).toMatchObject({ currentUser: USER, loading: false });
  expect(saved()).toEqual(USER);
});

it("opens as the remembered person, and forgets them if they're signed out", async () => {
  localStorage.setItem("hiosLastUser", JSON.stringify(USER));
  const answer = await open();
  expect(seen).toMatchObject({ currentUser: USER, loading: false });
  await answer(null);
  expect(seen.currentUser).toBeNull();
  expect(saved()).toBeNull();
});

it("doesn't remember someone who hasn't verified their email", async () => {
  const answer = await open();
  await answer({ ...USER, emailVerified: false });
  expect(saved()).toBeNull();
});

it("ignores a broken copy", async () => {
  localStorage.setItem("hiosLastUser", "{oops");
  await open();
  expect(seen).toMatchObject({ currentUser: null, loading: true });
});

it("changes the real account, not the remembered one", async () => {
  localStorage.setItem("hiosLastUser", JSON.stringify(USER));
  await open();
  await expect(seen.deleteAccount("pw")).rejects.toThrow();
  expect(firebase.deleteUser).not.toHaveBeenCalled();

  const real = { ...USER };
  auth.currentUser = real;
  await act(() => seen.changeName("Annie"));
  expect(saved().displayName).toBe("Annie");
  await seen.changePassword("old", "new");
  expect(firebase.reauthenticateWithCredential).toHaveBeenCalledWith(real, { email: USER.email, password: "old" });
  expect(firebase.updatePassword).toHaveBeenCalledWith(real, "new");
});

it("doesn't change anything if the password is wrong", async () => {
  auth.currentUser = { ...USER };
  await open();
  firebase.reauthenticateWithCredential.mockRejectedValue(new Error("wrong"));
  await expect(seen.changePassword("bad", "new")).rejects.toThrow("wrong");
  await expect(seen.deleteAccount("bad")).rejects.toThrow("wrong");
  expect(firebase.updatePassword).not.toHaveBeenCalled();
  expect(firebase.deleteUser).not.toHaveBeenCalled();
});
