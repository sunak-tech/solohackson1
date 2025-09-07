// frontend/src/app/timetable/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useUserStore } from '@/app/store/userStore';
import { useRouter } from 'next/navigation';
import TimetableGrid from '@/app/components/TimetableGrid'; // 作成したUIコンポーネントをインポート

export default function TimetablePage() {
  const { currentUser } = useUserStore();
  const router = useRouter();
  const [timetable, setTimetable] = useState([]);
  // 他のState（例：モーダルの表示状態など）もここに追加

  // ユーザーの時間割を取得する関数
  const fetchTimetable = async () => {
    if (!currentUser) return;
    const response = await fetch(`http://localhost:8787/api/users/${currentUser.id}/timetable`);
    const data = await response.json();
    setTimetable(data);
  };

  useEffect(() => {
    if (!currentUser) {
      router.push('/login');
      return;
    }
    fetchTimetable();
  }, [currentUser, router]);

  // 空のセルをクリックしたときの処理
  const handleCellClick = (day: string, time: number) => {
    // ここで講義追加用のモーダルを開くなどの処理を実装
    alert(`講義を追加します (Day: ${day}, Time: ${time})`);
    // 例: router.push(`/add-lecture?day=${day}&time=${time}`);
  };

  // 講義が入っているセルをクリックしたときの処理
  const handleLectureClick = (lectureId: number) => {
    // 履修者一覧ページに遷移する
    router.push(`/lectures/${lectureId}/students`);
  };

  return (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-8">
      <div className="container mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">
            {currentUser?.name}さんの時間割
          </h1>
          <button 
            onClick={() => alert('講義追加モーダルを開きます')}
            className="bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            講義を追加
          </button>
        </div>
        
        {/* 新しいTimetableGridコンポーネントにデータを渡して表示 */}
        <TimetableGrid 
          lectures={timetable}
          onCellClick={handleCellClick}
          onLectureClick={handleLectureClick}
        />

        <div className="mt-8 p-4 bg-white rounded-lg shadow-md text-sm text-gray-600">
            <h3 className="font-bold mb-2">使い方</h3>
            <ul className="list-disc list-inside">
                <li><span className="font-semibold">[+]</span> のセルをクリックして、新しい講義を追加します。</li>
                <li>講義名が表示されているセルをクリックすると、その講義の履修者一覧を見ることができます。</li>
            </ul>
        </div>
      </div>
    </div>
  );
}