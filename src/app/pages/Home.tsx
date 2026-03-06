import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { useEffect, useState } from "react";
import { Trophy, Volume2, VolumeX } from "lucide-react";
import { BackgroundMusic } from "../components/BackgroundMusic";

interface LeaderboardEntry {
  name: string;
  snakeCount: number;
  date: string;
}

export default function Home() {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [musicEnabled, setMusicEnabled] = useState(true);

  useEffect(() => {
    // Загрузка таблицы лидеров из localStorage
    const savedLeaderboard = localStorage.getItem("snakeLeaderboard");
    if (savedLeaderboard) {
      setLeaderboard(JSON.parse(savedLeaderboard));
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-gradient-to-br from-purple-900 via-blue-900 to-black">
      <BackgroundMusic enabled={musicEnabled} />
      
      {/* Кнопка музыки */}
      <div className="fixed top-4 right-4 z-50">
        <Button
          onClick={() => setMusicEnabled(!musicEnabled)}
          variant="outline"
          size="icon"
          className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/20 text-white"
        >
          {musicEnabled ? (
            <Volume2 className="size-5" />
          ) : (
            <VolumeX className="size-5" />
          )}
        </Button>
      </div>

      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Trophy className="size-12 text-yellow-400" />
            <h1 className="text-5xl font-bold text-white">Таблица Лидеров</h1>
          </div>
          <p className="text-xl text-gray-300">
            Держите курсор, чтобы создать как можно больше змеек!
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-xl shadow-2xl overflow-hidden border border-white/20">
          <Table>
            <TableHeader>
              <TableRow className="border-white/20 hover:bg-white/5">
                <TableHead className="text-yellow-400 font-bold">Место</TableHead>
                <TableHead className="text-yellow-400 font-bold">Игрок</TableHead>
                <TableHead className="text-yellow-400 font-bold text-right">
                  Змеек
                </TableHead>
                <TableHead className="text-yellow-400 font-bold text-right">
                  Дата
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaderboard.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center text-gray-400 py-8"
                  >
                    Пока нет результатов. Будьте первым!
                  </TableCell>
                </TableRow>
              ) : (
                leaderboard.map((entry, index) => (
                  <TableRow
                    key={index}
                    className="border-white/10 hover:bg-white/5 text-white"
                  >
                    <TableCell className="font-bold">
                      {index === 0 && "🥇"}
                      {index === 1 && "🥈"}
                      {index === 2 && "🥉"}
                      {index > 2 && `#${index + 1}`}
                    </TableCell>
                    <TableCell>{entry.name}</TableCell>
                    <TableCell className="text-right font-bold text-green-400">
                      {entry.snakeCount}
                    </TableCell>
                    <TableCell className="text-right text-gray-400">
                      {new Date(entry.date).toLocaleDateString("ru-RU")}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex justify-center">
          <Button
            onClick={() => navigate("/game")}
            className="text-xl px-12 py-6 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white font-bold rounded-full shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
            size="lg"
          >
            Начать
          </Button>
        </div>
      </div>
    </div>
  );
}