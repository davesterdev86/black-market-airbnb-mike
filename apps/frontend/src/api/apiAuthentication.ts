import { store } from "../redux/Store";
import { setUserData, setUserFavListing, removeUserFavListing } from "../redux/AppSlice";

type MockUser = { id: string; email: string; user_metadata: { name: string } };

const USER_KEY = "mock_user";
const favKeyFor = (userId: string) => `mock_favorites_${userId}`;

function readStoredUser(): MockUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function persistUser(user: MockUser | null) {
  if (!user) {
    localStorage.removeItem(USER_KEY);
    return;
  }
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function readFavorites(userId: string): Array<string | number> {
  const raw = localStorage.getItem(favKeyFor(userId));
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeFavorites(userId: string, items: Array<string | number>) {
  localStorage.setItem(favKeyFor(userId), JSON.stringify(items));
}

export async function signInWithGoogle(): Promise<void> {
  const mockUser: MockUser = { id: "mock-user", email: "rajat@airbnb.com", user_metadata: { name: "Guest" } };
  persistUser(mockUser);
  store.dispatch(setUserData(mockUser));
}

export async function getUserLogout(): Promise<void> {
  const user = readStoredUser();
  if (user) {
    localStorage.removeItem(favKeyFor(user.id));
  }
  persistUser(null);
  store.dispatch(setUserData(null));
}

export async function getUserData(): Promise<MockUser | null> {
  const user = readStoredUser();
  if (user) {
    store.dispatch(setUserData(user));
    const favorites = readFavorites(user.id);
    store.dispatch(setUserFavListing(favorites));
    return user;
  }
  return null;
}

export async function loginWithEmail(email: string, password: string): Promise<void> {
  if (!email || !password) throw new Error("Email and password are required.");
  const mockUser: MockUser = { id: "mock-user", email, user_metadata: { name: "Guest" } };
  persistUser(mockUser);
  store.dispatch(setUserData(mockUser));
}

export async function saveFavorite(itemId: string | number): Promise<void> {
  const user = readStoredUser();
  if (!user) throw new Error("User not found");
  const favs = new Set(readFavorites(user.id));
  favs.add(itemId);
  const list = Array.from(favs);
  writeFavorites(user.id, list);
  store.dispatch(setUserFavListing(list));
}

export async function deleteFavorite(itemId: string | number): Promise<void> {
  const user = readStoredUser();
  if (!user) return;
  const list = readFavorites(user.id).filter((it) => it !== itemId);
  writeFavorites(user.id, list);
  store.dispatch(removeUserFavListing(itemId));
}

export async function getFavoriteListing(itemId: string | number): Promise<any> {
  const user = readStoredUser();
  if (!user) return [];
  const list = readFavorites(user.id);
  return list.includes(itemId) ? [{ user_id: user.id, item_id: itemId }] : [];
}

// Initialize from storage on module load
getUserData();
