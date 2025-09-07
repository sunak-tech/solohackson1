// frontend/src/app/signup/page.tsx
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SignUpPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const response = await fetch('http://localhost:8787/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });

    if (response.ok) {
      alert('登録が完了しました！ログインページに移動します。');
      router.push('/login'); // ログインページは別途作成
    } else {
      alert('登録に失敗しました。メールアドレスが既に使用されている可能性があります。');
    }
  };
  
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-center">新規登録</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name Input */}
          <div>
            <label className="block mb-2 text-sm font-medium">名前</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="..."/>
          </div>
          {/* Email Input */}
          <div>
            <label className="block mb-2 text-sm font-medium">大学メールアドレス</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="..."/>
          </div>
          {/* Password Input */}
          <div>
            <label className="block mb-2 text-sm font-medium">パスワード</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="..."/>
          </div>
          <button type="submit" className="w-full px-4 py-2 font-semibold text-white bg-indigo-600 rounded-md ...">
            登録する
          </button>
        </form>
      </div>
    </div>
  );
}