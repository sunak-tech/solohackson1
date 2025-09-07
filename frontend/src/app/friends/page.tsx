// frontend/src/app/friends/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useUserStore } from '@/app/store/userStore';
import StudentCard from '@/app/components/StudentCard';

export default function FriendsPage() {
  const { currentUser } = useUserStore();
  const [pendingRequests, setPendingRequests] = useState([]);
  const [friends, setFriends] = useState([]);

  // データを再取得する関数
  const fetchData = async () => {
    if (!currentUser) return;
    // 申請中リクエストを取得
    const reqRes = await fetch(`http://localhost:8787/api/users/${currentUser.id}/pending-requests`);
    const reqData = await reqRes.json();
    setPendingRequests(reqData);

    // フレンド一覧を取得
    const friendRes = await fetch(`http://localhost:8787/api/users/${currentUser.id}/friends`);
    const friendData = await friendRes.json();
    setFriends(friendData);
  };

  useEffect(() => {
    fetchData();
  }, [currentUser]);
  
  const handleAccept = async (requestId) => {
    await fetch(`http://localhost:8787/api/friend-requests/${requestId}/accept`, {
        method: 'PUT'
    });
    // 承認後にデータを再取得して画面を更新
    fetchData(); 
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* フレンド申請一覧セクション */}
      <section>
        <h2 className="text-2xl font-bold mb-4">届いたフレンド申請</h2>
        {pendingRequests.length > 0 ? (
          <div className="space-y-2">
            {pendingRequests.map((req) => (
              <div key={req.requestId} className="flex items-center justify-between p-3 bg-gray-100 rounded-lg">
                <p>{req.requester.name}さんから申請が届いています。</p>
                <button onClick={() => handleAccept(req.requestId)} className="bg-green-500 text-white font-bold py-1 px-3 rounded-lg hover:bg-green-700">
                  承認
                </button>
              </div>
            ))}
          </div>
        ) : <p>新しいフレンド申請はありません。</p>}
      </section>

      <hr className="my-8" />

      {/* フレンド一覧セクション */}
      <section>
        <h2 className="text-2xl font-bold mb-4">フレンド一覧</h2>
        {friends.length > 0 ? (
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
             {friends.map((friend) => (
               <StudentCard key={friend.id} user={friend} />
             ))}
           </div>
        ) : <p>まだフレンドがいません。</p>}
      </section>
    </div>
  );
}