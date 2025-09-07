// frontend/src/components/StudentCard.tsx


'use client'; // onClickを使うので追記
import { useUserStore } from '@/app/store/userStore'; // ログインユーザー情報を取得

// ユーザー情報の型を定義
interface UserProfile {
  id: number;
  name: string;
  profile: {
    faculty: string;
    hobby: string;
    club: string;
  };
}

export default function StudentCard({ user }: { user: UserProfile }) {
  const { currentUser } = useUserStore();

  const handleFriendRequest = async () => {
    if (!currentUser) {
      alert('ログインしてください');
      return;
    }
    
    // APIを呼び出してフレンド申請
    const response = await fetch('http://localhost:8787/api/friend-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requesterId: currentUser.id,
        recipientId: user.id,
      }),
    });

    if (response.ok) {
      alert('フレンド申請を送信しました！');
    } else {
      alert('申請に失敗しました。');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md ...">
      {/* ... */}
      <div className="mt-6">
        {/* onClickイベントハンドラを追加 */}
        <button 
          onClick={handleFriendRequest}
          className="w-full bg-indigo-500 ...">
          フレンド申請
        </button>
      </div>
    </div>
  );
}