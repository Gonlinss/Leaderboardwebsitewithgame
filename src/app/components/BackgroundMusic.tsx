import { useEffect, useRef } from "react";

interface BackgroundMusicProps {
  enabled: boolean;
}

export function BackgroundMusic({ enabled }: BackgroundMusicProps) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const isPlayingRef = useRef(false);
  const masterGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    // Создание AudioContext
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioContextRef.current = new AudioContextClass();

    const playAmbientMusic = () => {
      if (!audioContextRef.current || isPlayingRef.current) return;
      isPlayingRef.current = true;

      const ctx = audioContextRef.current;
      const masterGain = ctx.createGain();
      masterGain.gain.value = enabled ? 0.15 : 0; // Тихая громкость
      masterGain.connect(ctx.destination);
      masterGainRef.current = masterGain;

      // Функция для создания ambient нот
      const playNote = (frequency: number, duration: number, delay: number) => {
        setTimeout(() => {
          if (!ctx) return;

          const oscillator = ctx.createOscillator();
          const gainNode = ctx.createGain();

          oscillator.type = "sine";
          oscillator.frequency.value = frequency;

          gainNode.gain.setValueAtTime(0, ctx.currentTime);
          gainNode.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.5);
          gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);

          oscillator.connect(gainNode);
          gainNode.connect(masterGain);

          oscillator.start(ctx.currentTime);
          oscillator.stop(ctx.currentTime + duration);
        }, delay);
      };

      // Ambient последовательность (пентатоническая гамма)
      const notes = [
        { freq: 261.63, duration: 4 }, // C4
        { freq: 293.66, duration: 3 }, // D4
        { freq: 329.63, duration: 5 }, // E4
        { freq: 392.00, duration: 4 }, // G4
        { freq: 440.00, duration: 3 }, // A4
        { freq: 523.25, duration: 6 }, // C5
      ];

      // Создание ambient паттерна
      const createPattern = (startTime: number) => {
        notes.forEach((note, index) => {
          playNote(note.freq, note.duration, startTime + index * 2000);
          // Добавление гармоники
          playNote(note.freq * 2, note.duration * 0.8, startTime + index * 2000 + 500);
        });
      };

      // Запуск паттернов
      const loopMusic = () => {
        createPattern(0);
        setTimeout(loopMusic, 12000); // Повторять каждые 12 секунд
      };

      loopMusic();

      // Добавление низкочастотного дрона для глубины
      const createDrone = () => {
        const droneOsc = ctx.createOscillator();
        const droneGain = ctx.createGain();

        droneOsc.type = "sine";
        droneOsc.frequency.value = 65.41; // C2
        droneGain.gain.value = 0.05;

        droneOsc.connect(droneGain);
        droneGain.connect(masterGain);

        droneOsc.start();

        // Останавливаем и пересоздаем дрон каждые 30 секунд для избежания проблем
        setTimeout(() => {
          droneOsc.stop();
          createDrone();
        }, 30000);
      };

      createDrone();
    };

    // Запуск музыки при первом взаимодействии пользователя
    const startMusic = () => {
      if (audioContextRef.current?.state === "suspended") {
        audioContextRef.current.resume();
      }
      playAmbientMusic();
      document.removeEventListener("click", startMusic);
      document.removeEventListener("touchstart", startMusic);
      document.removeEventListener("keydown", startMusic);
    };

    document.addEventListener("click", startMusic);
    document.addEventListener("touchstart", startMusic);
    document.addEventListener("keydown", startMusic);

    return () => {
      document.removeEventListener("click", startMusic);
      document.removeEventListener("touchstart", startMusic);
      document.removeEventListener("keydown", startMusic);
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Обновление громкости при изменении enabled
  useEffect(() => {
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = enabled ? 0.15 : 0;
    }
  }, [enabled]);

  return null;
}