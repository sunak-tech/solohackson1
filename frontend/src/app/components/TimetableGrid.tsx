// frontend/src/components/TimetableGrid.tsx
'use client';

// Propsの型定義
interface Lecture {
  id: number;
  name: string;
  teacher: string;
  period: { day: string; time: number };
}

interface TimetableGridProps {
  lectures: Lecture[];
  onCellClick: (day: string, time: number) => void;
  onLectureClick: (lectureId: number) => void;
}

export default function TimetableGrid({ lectures, onCellClick, onLectureClick }: TimetableGridProps) {
  const days = ['mon', 'tue', 'wed', 'thu', 'fri'];
  const periods = [1, 2, 3, 4, 5];
  const dayLabels: { [key: string]: string } = { mon: '月', tue: '火', wed: '水', thu: '木', fri: '金' };

  return (
    <div className="bg-white p-4 rounded-xl shadow-lg">
      <div className="grid grid-cols-6 gap-2 text-center font-bold text-gray-600">
        <div className="py-2"></div> {/* 左上の空白セル */}
        {days.map(day => (
          <div key={day} className="py-2">{dayLabels[day]}</div>
        ))}
      </div>
      {periods.map(time => (
        <div key={time} className="grid grid-cols-6 gap-2 items-stretch">
          <div className="text-center font-bold text-gray-600 py-4">{time}</div>
          {days.map(day => {
            const lecture = lectures.find(l => l.period.day === day && l.period.time === time);
            return (
              <div
                key={`${day}-${time}`}
                onClick={() => lecture ? onLectureClick(lecture.id) : onCellClick(day, time)}
                className={`flex items-center justify-center min-h-[80px] p-2 rounded-lg border-2 border-dashed transition-all duration-200 cursor-pointer ${
                  lecture
                    ? 'bg-indigo-100 border-indigo-300 hover:bg-indigo-200'
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {lecture ? (
                  <div className="text-center">
                    <p className="font-bold text-sm text-indigo-800">{lecture.name}</p>
                    <p className="text-xs text-gray-500 mt-1">{lecture.teacher}</p>
                  </div>
                ) : (
                  <span className="text-gray-300 text-2xl">+</span>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}