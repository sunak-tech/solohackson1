// frontend/src/app/lectures/[lectureId]/students/page.tsx
'use client';

import { useEffect, useState } from 'react';
import StudentCard from '@/app/components/StudentCard'; // 先ほど作成したカードコンポーネント

// ユーザー情報の型定義 (StudentCardと共通なので本来は別ファイルに分けると良い)
interface UserProfile {
  id: number;
  name: string;
  profile: {
    faculty: string;
    hobby: string;
    club: string;
  };
}

export default function StudentListPage({ params }: { params: { lectureId: string } }) {
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!params.lectureId) return;

    // APIを呼び出して履修者リストを取得
    const fetchStudents = async () => {
      setIsLoading(true);
      const response = await fetch(`http://localhost:8787/api/lectures/${params.lectureId}/students`);
      if (response.ok) {
        const data = await response.json();
        setStudents(data);
      }
      setIsLoading(false);
    };

    fetchStudents();
  }, [params.lectureId]);

  if (isLoading) {
    return <div className="text-center mt-10">読み込み中...</div>;
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          「講義名」の履修者一覧
        </h1>

        {students.length > 0 ? (
          // 学生カードをレスポンシブなグリッドで表示
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {students.map((student) => (
              <StudentCard key={student.id} user={student} />
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500">
            この講義を履修している学生はまだいません。
          </p>
        )}
      </div>
    </div>
  );
}