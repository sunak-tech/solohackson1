// backend/src/index.ts

import { Hono } from 'hono'
import { PrismaClient } from '@prisma/client';
import { cors } from 'hono/cors'
import { logger } from 'hono/logger' // 1. loggerをインポート
import { PrismaD1 } from '@prisma/adapter-d1';

// Honoの型定義を拡張して、envにDBがあることを知らせる
type Bindings = {
  DB: D1Database;
};


type Variables = {
  prisma: PrismaClient
}

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>()

let prisma: PrismaClient | null = null

app.use('*', async (c, next) => {
  if (!prisma) {
    const adapter = new PrismaD1(c.env.DB)
    prisma = new PrismaClient({ adapter } as any) // ← adapter対応
  }
  c.set('prisma', prisma)
  await next()
})

// --- ミドルウェア設定 ---
app.use('*', logger()) // 2. loggerを登録 (CORSより前がおすすめ)
app.use('*', cors({
  origin: 'http://localhost:3000',
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['POST', 'GET', 'PUT', 'OPTIONS'], // PUTを追加
  credentials: true,
}))


// --- APIルート定義 ---

// ルートパス
app.get('/', (c) => {
  return c.json({ message: 'Hello from Hono!'})
})

app.post('/api/auth/signup', async (c) => {
  const prisma = c.get('prisma'); 
  const { name, email, password } = await c.req.json();
  console.log(email, password)
  const hashedPassword = password + "_hashed"; 

  const newUser = await prisma.user.create({
    data: { name, email, password: hashedPassword },
  })

  return c.json({ id: newUser.id, name: newUser.name, email: newUser.email }, 201)


});


// ログインAPI
app.post('/api/auth/login', async (c) => {
  const prisma = c.get('prisma');
  const { email, password } = await c.req.json();
  console.log(email, password)

  if (!email || !password) {
    return c.json({ error: 'Email and password are required' }, 400);
  }

  try {
    // 1. メールアドレスでユーザーをデータベースから探す
    const user = await prisma.user.findUnique({
      where: { email: email },
    });
    console.log(email, password)

    // 2. ユーザーが見つからない、またはパスワードが一致しない場合はエラー
    // (今回は簡易的なパスワードチェック)
    const hashedPassword = password + "_hashed"; // 新規登録時と同じロジック
    console.log("Expected password:", hashedPassword);
    if (!user || user.password !== hashedPassword) {
      console.log("Password mismatch or user not found");
      return c.json({ error: 'Invalid email or password' }, 401); // 401: Unauthorized
    }

    // 3. ログイン成功。パスワード以外のユーザー情報を返す
    return c.json({
      id: user.id,
      name: user.name,
      email: user.email,
    });
    
  } catch (e) {
    console.error('💥 Login Error:', e);
    return c.json({ error: 'An internal error occurred' }, 500);
  }
});

// 特定ユーザーのプロフィールを取得するAPI
app.get('/api/users/:id/profile', (c) => {
  const id = c.req.param('id');
  const user = dummyUsers.find(u => u.id === Number(id));
  if (!user) {
    return c.json({ error: 'User not found' }, 404);
  }
  return c.json(user.profile);
});

// 特定ユーザーのプロフィールを更新するAPI
app.put('/api/users/:id/profile', async (c) => {
  const id = c.req.param('id');
  const userIndex = dummyUsers.findIndex(u => u.id === Number(id));
  if (userIndex === -1) {
    return c.json({ error: 'User not found' }, 404);
  }
  const updatedProfile = await c.req.json();
  // 元のデータを保持しつつ、新しいデータで上書き
  dummyUsers[userIndex].profile = { ...dummyUsers[userIndex].profile, ...updatedProfile };
  return c.json(dummyUsers[userIndex].profile);
});


// backend/src/index.ts のAPIルート定義セクションに追記

// 講義マスターの一覧を返すAPI
app.get('/api/lectures', (c) => {
  return c.json(dummyLectures);
});

// 特定ユーザーの時間割を返すAPI
app.get('/api/users/:id/timetable', (c) => {
  const userId = Number(c.req.param('id'));
  
  // ユーザーの履修情報を取得
  const userEntries = dummyTimetableEntries.filter(entry => entry.userId === userId);
  
  // 履修情報から、講義マスターの詳細情報を結合して返す
  const userTimetable = userEntries.map(entry => {
    return dummyLectures.find(lecture => lecture.id === entry.lectureId);
  });

  return c.json(userTimetable);
});

// ユーザーの時間割に講義を追加するAPI
app.post('/api/users/:id/timetable', async (c) => {
  const userId = Number(c.req.param('id'));
  const { lectureId } = await c.req.json();

  // すでに追加済みでないかチェック (任意)
  const exists = dummyTimetableEntries.some(entry => entry.userId === userId && entry.lectureId === lectureId);
  if (exists) {
    return c.json({ error: 'Already registered' }, 409); // 409: Conflict
  }

  dummyTimetableEntries.push({ userId, lectureId });
  return c.json({ success: true }, 201);
});




// backend/src/index.ts のAPIルート定義セクションに追記

// 特定の講義を履修している学生一覧を返すAPI
app.get('/api/lectures/:lectureId/students', (c) => {
  const lectureId = Number(c.req.param('lectureId'));

  // 1. その講義を履修しているエントリーを絞り込む
  const studentEntries = dummyTimetableEntries.filter(
    (entry) => entry.lectureId === lectureId
  );

  // 2. 絞り込んだエントリーからユーザーIDのリストを作成
  const studentIds = studentEntries.map((entry) => entry.userId);

  // 3. ユーザーIDリストを元に、完全なユーザープロフィール情報を取得
  const students = dummyUsers.filter((user) => studentIds.includes(user.id));
  
  // 4. フロントエンドに必要な情報だけを抽出して返す (パスワードなどは含めない)
  const studentProfiles = students.map(s => ({
    id: s.id,
    name: s.name,
    profile: s.profile
  }));

  return c.json(studentProfiles);
});

// backend/src/index.ts のAPIルート定義セクションに追記

// フレンド申請を送るAPI
app.post('/api/friend-requests', async (c) => {
  const { requesterId, recipientId } = await c.req.json();
  
  // 既に申請済み・フレンド済みでないかチェック（省略）

  const newRequest = {
    id: Math.random(),
    requesterId,
    recipientId,
    status: 'pending',
  };
  dummyFriendships.push(newRequest);
  
  return c.json(newRequest, 201);
});

// フレンド申請を承認するAPI
app.put('/api/friend-requests/:id/accept', (c) => {
  const requestId = Number(c.req.param('id'));
  const request = dummyFriendships.find(f => f.id === requestId);

  if (!request) {
    return c.json({ error: 'Request not found' }, 404);
  }
  request.status = 'accepted';
  return c.json(request);
});

// 特定ユーザーのフレンド一覧を取得するAPI
app.get('/api/users/:userId/friends', (c) => {
  const userId = Number(c.req.param('userId'));

  // 自分が申請したか、または申請されて承認された関係をすべて探す
  const friends = dummyFriendships
    .filter(f => f.status === 'accepted' && (f.requesterId === userId || f.recipientId === userId))
    .map(f => {
      // 自分ではない方のユーザーIDを取得
      const friendId = f.requesterId === userId ? f.recipientId : f.requesterId;
      // ユーザー情報を取得して返す
      const friendUser = dummyUsers.find(u => u.id === friendId);
      return {
        id: friendUser.id,
        name: friendUser.name,
        profile: friendUser.profile
      };
    });
  
  return c.json(friends);
});

// 特定ユーザーが受け取った、未承認のフレンド申請一覧を取得するAPI
app.get('/api/users/:userId/pending-requests', (c) => {
    const userId = Number(c.req.param('userId'));

    const requests = dummyFriendships
        .filter(f => f.recipientId === userId && f.status === 'pending')
        .map(f => {
            const requester = dummyUsers.find(u => u.id === f.requesterId);
            return {
                requestId: f.id,
                requester: {
                    id: requester.id,
                    name: requester.name
                }
            };
        });
    
    return c.json(requests);
});

export default app;