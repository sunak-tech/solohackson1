// frontend/src/app/profile/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useUserStore } from '@/app/store/userStore';
import { useRouter } from 'next/navigation';

// プロフィール情報の型を定義
interface Profile {
  faculty: string;
  hobby: string;
  club: string;
  bio: string;
}

export default function ProfilePage() {
  const { currentUser } = useUserStore();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // ログインしていなければ、ログインページにリダイレクト
    if (!currentUser) {
      router.push('/simple-login');
      return;
    }

    // ログインユーザーのIDを使ってプロフィール情報を取得
    const fetchProfile = async () => {
      const response = await fetch(`http://localhost:8787/api/users/${currentUser.id}/profile`);
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      }
      setIsLoading(false);
    };

    fetchProfile();
  }, [currentUser, router]);

  // プロフィール更新処理（フォームを作成して実装）
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    // ...フォームからデータを取得する処理...
    const response = await fetch(`http://localhost:8787/api/users/${currentUser!.id}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile), // 更新データを送信
    });
    if(response.ok) {
        alert('プロフィールを更新しました！');
    }
  };


  if (isLoading) {
    return <div>読み込み中...</div>;
  }

  if (!profile) {
    return <div>プロフィールが見つかりません。</div>;
  }

  return (
    <div>
      <h1>{currentUser?.name}のプロフィール</h1>
      <form onSubmit={handleUpdate}>
        <div>学部: {profile.faculty}</div>
        <br/>
        <label>趣味: 
          <input 
            type="text" 
            value={profile.hobby} 
            onChange={(e) => setProfile({...profile, hobby: e.target.value})} 
          />
        </label>
        <br/>
        <label>サークル: 
          <input 
            type="text" 
            value={profile.club}
            onChange={(e) => setProfile({...profile, club: e.target.value})}
          />
        </label>
        <br/>
        <label>自己紹介: 
          <textarea 
            value={profile.bio}
            onChange={(e) => setProfile({...profile, bio: e.target.value})}
          />
        </label>
        <br/>
        <button type="submit">更新</button>
      </form>
    </div>
  );
}