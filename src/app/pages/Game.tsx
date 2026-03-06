import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { ArrowLeft, Volume2, VolumeX } from "lucide-react";
import { BackgroundMusic } from "../components/BackgroundMusic";

interface Snake {
  segments: { x: number; y: number }[];
  vx: number;
  vy: number;
  hue: number;
  fromWall: "top" | "bottom" | "left" | "right";
}

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navigate = useNavigate();
  const [snakeCount, setSnakeCount] = useState(0);
  const [maxSnakes, setMaxSnakes] = useState(0);
  const [fps, setFps] = useState(0);
  const [cpuLoad, setCpuLoad] = useState(0);
  const [isPressed, setIsPressed] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);

  const snakesRef = useRef<Snake[]>([]);
  const lastSpawnTimeRef = useRef(0);
  const lastFrameTimeRef = useRef(performance.now());
  const fpsHistoryRef = useRef<number[]>([]);
  const animationFrameRef = useRef<number>();
  const MAX_SNAKES = 3000; // Увеличено для большего количества змеек

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { 
      alpha: false, // Отключаем прозрачность для производительности
      desynchronized: true // Для лучшей производительности
    });
    if (!ctx) return;

    // Установка размера canvas
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const spawnSnake = (fromWall: "top" | "bottom" | "left" | "right") => {
      // Ограничение количества змеек для производительности
      if (snakesRef.current.length >= MAX_SNAKES) {
        return;
      }

      const segmentCount = 15;
      const segments: { x: number; y: number }[] = [];
      let startX = 0;
      let startY = 0;
      let vx = 0;
      let vy = 0;

      const speedMultiplier = 1.75; // Увеличение скорости на 75%

      switch (fromWall) {
        case "top":
          startX = Math.random() * canvas.width;
          startY = 0;
          vx = (Math.random() - 0.5) * 2 * speedMultiplier;
          vy = (Math.random() * 2 + 1) * speedMultiplier;
          break;
        case "bottom":
          startX = Math.random() * canvas.width;
          startY = canvas.height;
          vx = (Math.random() - 0.5) * 2 * speedMultiplier;
          vy = -(Math.random() * 2 + 1) * speedMultiplier;
          break;
        case "left":
          startX = 0;
          startY = Math.random() * canvas.height;
          vx = (Math.random() * 2 + 1) * speedMultiplier;
          vy = (Math.random() - 0.5) * 2 * speedMultiplier;
          break;
        case "right":
          startX = canvas.width;
          startY = Math.random() * canvas.height;
          vx = -(Math.random() * 2 + 1) * speedMultiplier;
          vy = (Math.random() - 0.5) * 2 * speedMultiplier;
          break;
      }

      for (let i = 0; i < segmentCount; i++) {
        segments.push({ x: startX, y: startY });
      }

      snakesRef.current.push({
        segments,
        vx,
        vy,
        hue: Math.random() * 360,
        fromWall,
      });

      setSnakeCount((prev) => {
        const newCount = prev + 1;
        setMaxSnakes((max) => Math.max(max, newCount));
        return newCount;
      });
    };

    const animate = (currentTime: number) => {
      // Расчет FPS
      const deltaTime = currentTime - lastFrameTimeRef.current;
      const currentFps = 1000 / deltaTime;
      fpsHistoryRef.current.push(currentFps);
      if (fpsHistoryRef.current.length > 60) {
        fpsHistoryRef.current.shift();
      }
      const avgFps = Math.round(
        fpsHistoryRef.current.reduce((a, b) => a + b, 0) /
          fpsHistoryRef.current.length
      );
      setFps(avgFps);

      // Расчет загруженности CPU (симуляция на основе времени рендера)
      const frameTime = performance.now();
      
      lastFrameTimeRef.current = currentTime;

      // Spawn snakes при нажатии (100 в секунду = 1 каждые 10ms)
      if (isPressed && currentTime - lastSpawnTimeRef.current >= 10) {
        const walls: Array<"top" | "bottom" | "left" | "right"> = [
          "top",
          "bottom",
          "left",
          "right",
        ];
        const randomWall = walls[Math.floor(Math.random() * walls.length)];
        spawnSnake(randomWall);
        lastSpawnTimeRef.current = currentTime;
      }

      // Очистка canvas
      ctx.fillStyle = "rgba(10, 10, 20, 0.2)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Batch rendering - группируем операции по цвету
      const currentTimeMs = performance.now();
      const showTongue = Math.floor(currentTimeMs / 500) % 10 < 3;

      // Обновление и отрисовка змеек
      snakesRef.current.forEach((snake, index) => {
        // Обновление позиции головы
        const head = snake.segments[0];
        const newHead = {
          x: head.x + snake.vx,
          y: head.y + snake.vy,
        };

        // Отражение от стен
        if (newHead.x <= 0 || newHead.x >= canvas.width) {
          snake.vx *= -1;
          newHead.x = Math.max(0, Math.min(canvas.width, newHead.x));
        }
        if (newHead.y <= 0 || newHead.y >= canvas.height) {
          snake.vy *= -1;
          newHead.y = Math.max(0, Math.min(canvas.height, newHead.y));
        }

        // Добавление небольшого случайного движения
        snake.vx += (Math.random() - 0.5) * 0.1;
        snake.vy += (Math.random() - 0.5) * 0.1;

        // Ограничение скорости (увеличено на 75%)
        const maxSpeed = 5.25;
        const speed = Math.sqrt(snake.vx ** 2 + snake.vy ** 2);
        if (speed > maxSpeed) {
          snake.vx = (snake.vx / speed) * maxSpeed;
          snake.vy = (snake.vy / speed) * maxSpeed;
        }

        // Обновление сегментов
        snake.segments.unshift(newHead);
        snake.segments.pop();

        // Отрисовка тела змейки с градиентом и переменной толщиной
        for (let i = 0; i < snake.segments.length - 1; i++) {
          const segment = snake.segments[i];
          const nextSegment = snake.segments[i + 1];
          
          // Расчет толщины (толще в середине, тоньше к хвосту)
          const progress = i / snake.segments.length;
          const thickness = 3 + Math.sin(progress * Math.PI) * 3; // От 3 до 6 и обратно к 3
          
          // Градиент цвета (ярче у головы, темнее к хвосту)
          const lightness = 65 - progress * 20; // От 65% до 45%
          const saturation = 75 - progress * 15; // От 75% до 60%
          
          ctx.strokeStyle = `hsl(${snake.hue}, ${saturation}%, ${lightness}%)`;
          ctx.lineWidth = thickness;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          
          ctx.beginPath();
          ctx.moveTo(segment.x, segment.y);
          ctx.lineTo(nextSegment.x, nextSegment.y);
          ctx.stroke();
        }

        // Отрисовка головы змейки
        const headX = snake.segments[0].x;
        const headY = snake.segments[0].y;
        const angle = Math.atan2(snake.vy, snake.vx);
        
        // Голова - овальная форма
        ctx.save();
        ctx.translate(headX, headY);
        ctx.rotate(angle);
        
        // Тело головы
        ctx.fillStyle = `hsl(${snake.hue}, 80%, 65%)`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Контур головы для выразительности
        ctx.strokeStyle = `hsl(${snake.hue}, 90%, 50%)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        
        // Милые глазки
        const eyeOffsetX = 3;
        const eyeOffsetY = 2.5;
        
        // Белки глаз
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(eyeOffsetX, -eyeOffsetY, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(eyeOffsetX, eyeOffsetY, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Зрачки
        ctx.fillStyle = "#2a2a2a";
        ctx.beginPath();
        ctx.arc(eyeOffsetX + 0.5, -eyeOffsetY, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(eyeOffsetX + 0.5, eyeOffsetY, 1, 0, Math.PI * 2);
        ctx.fill();
        
        // Блики в глазах для милоты
        ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
        ctx.beginPath();
        ctx.arc(eyeOffsetX + 0.8, -eyeOffsetY - 0.3, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(eyeOffsetX + 0.8, eyeOffsetY - 0.3, 0.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Милая улыбка
        ctx.strokeStyle = `hsl(${snake.hue}, 90%, 40%)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(5, 0, 2, 0.2, Math.PI - 0.2);
        ctx.stroke();
        
        // Язычок (иногда)
        if (showTongue && index < 10) {
          ctx.strokeStyle = `hsl(${(snake.hue + 180) % 360}, 70%, 50%)`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(8, 0);
          ctx.lineTo(11, -1.5);
          ctx.moveTo(11, -1.5);
          ctx.lineTo(12, -2);
          ctx.moveTo(11, -1.5);
          ctx.lineTo(12, -1);
          ctx.stroke();
        }
        
        ctx.restore();
      });

      // Расчет загруженности CPU
      const renderTime = performance.now() - frameTime;
      const cpuUsage = Math.min(100, (renderTime / 16.67) * 100);
      setCpuLoad(Math.round(cpuUsage));

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPressed]);

  useEffect(() => {
    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);
    const handleTouchStart = () => setIsPressed(true);
    const handleTouchEnd = () => setIsPressed(false);

    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("touchstart", handleTouchStart);
    window.addEventListener("touchend", handleTouchEnd);

    return () => {
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, []);

  const handleEndGame = () => {
    setGameOver(true);
    const playerName = prompt("Введите ваше имя для таблицы лидеров:");
    if (playerName) {
      const leaderboard = JSON.parse(
        localStorage.getItem("snakeLeaderboard") || "[]"
      );
      leaderboard.push({
        name: playerName,
        snakeCount: maxSnakes,
        date: new Date().toISOString(),
      });
      leaderboard.sort((a: any, b: any) => b.snakeCount - a.snakeCount);
      leaderboard.splice(10); // Оставляем только топ-10
      localStorage.setItem("snakeLeaderboard", JSON.stringify(leaderboard));
    }
    navigate("/");
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black">
      <BackgroundMusic enabled={musicEnabled} />
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        style={{ touchAction: "none" }}
      />

      {/* HUD */}
      <div className="absolute top-4 left-4 space-y-2 pointer-events-none select-none">
        <div className="bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-lg font-mono">
          <div className="text-sm text-gray-400">FPS</div>
          <div className="text-2xl font-bold text-green-400">{fps}</div>
        </div>
        <div className="bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-lg font-mono">
          <div className="text-sm text-gray-400">Загруженность</div>
          <div className="text-2xl font-bold text-blue-400">{cpuLoad}%</div>
        </div>
        <div className="bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-lg font-mono">
          <div className="text-sm text-gray-400">Змеек</div>
          <div className="text-2xl font-bold text-purple-400">{snakeCount}</div>
        </div>
        <div className="bg-black/70 backdrop-blur-sm text-white px-4 py-2 rounded-lg font-mono">
          <div className="text-sm text-gray-400">Максимум</div>
          <div className="text-2xl font-bold text-yellow-400">{maxSnakes}</div>
        </div>
      </div>

      {/* Кнопки управления */}
      <div className="absolute top-4 right-4 flex gap-2 pointer-events-auto">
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
        <Button
          onClick={handleEndGame}
          variant="destructive"
          className="bg-red-600 hover:bg-red-700"
        >
          <ArrowLeft className="mr-2 size-4" />
          Закончить
        </Button>
      </div>

      {/* Инструкции */}
      {snakeCount === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-black/80 backdrop-blur-sm text-white px-8 py-6 rounded-2xl text-center max-w-md">
            <h2 className="text-3xl font-bold mb-4">Как играть</h2>
            <p className="text-xl">
              Нажмите и удерживайте курсор или палец,
              <br />
              чтобы создавать змеек из стен!
            </p>
            <p className="text-sm text-gray-400 mt-4">
              Цель: создать как можно больше змеек
            </p>
          </div>
        </div>
      )}
    </div>
  );
}