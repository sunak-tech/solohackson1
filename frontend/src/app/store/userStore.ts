// frontend/src/store/userStore.ts
import { create } from 'zustand';

// ユーザー情報の型を定義
interface User {
  id: number;
  name: string;
  email: string;
}

// ストアの型を定義
interface UserState {
  currentUser: User | null;
  login: (user: User) => void;
  logout: () => void;
}

// ストアを作成
export const useUserStore = create<UserState>((set) => ({
  currentUser: null,
  login: (user) => set({ currentUser: user }),
  logout: () => set({ currentUser: null }),
}));