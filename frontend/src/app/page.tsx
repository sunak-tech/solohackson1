// frontend/src/app/page.tsx
import Link from 'next/link';

export default function TopPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <h1 className="text-5xl font-extrabold text-indigo-600">Campus Compass</h1>
      <p className="mt-4 text-lg text-gray-600">新しい学内コミュニケーションを、ここから。</p>
      <div className="mt-8 space-x-4">
        <Link href="/signup" className="px-6 py-3 font-semibold text-white bg-indigo-500 rounded-lg hover:bg-indigo-700">
          新規登録
        </Link>
        <Link href="/login" className="px-6 py-3 font-semibold text-indigo-700 bg-gray-200 rounded-lg hover:bg-gray-300">
          ログイン
        </Link>
      </div>
    </div>
  );
}