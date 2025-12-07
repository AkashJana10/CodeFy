// components/StopWatch.js
import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const Stopwatch = () => {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  // Calculate time left until midnight
  function calculateTimeLeft() {
    const now = new Date();
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    return midnight.getTime() - now.getTime();
  }

  // Format milliseconds to HH:MM:SS
  function formatTime(milliseconds) {
    if (milliseconds <= 0) {
      return { hours: '00', minutes: '00', seconds: '00' };
    }

    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return {
      hours: hours.toString().padStart(2, '0'),
      minutes: minutes.toString().padStart(2, '0'),
      seconds: seconds.toString().padStart(2, '0')
    };
  }

  useEffect(() => {
    const intervalId = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  const { hours, minutes, seconds } = formatTime(timeLeft);

  // Determine time status for styling
  const getTimeStatus = () => {
    if (timeLeft > 6 * 60 * 60 * 1000) return 'normal'; // More than 6 hours
    if (timeLeft > 60 * 60 * 1000) return 'warning'; // 1-6 hours
    return 'urgent'; // Less than 1 hour
  };

  const timeStatus = getTimeStatus();

  const statusStyles = {
    normal: 'border-green-500/30 bg-green-500/10 text-green-400',
    warning: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-400',
    urgent: 'border-red-500/30 bg-red-500/10 text-red-400'
  };

  return (
    <div className={`flex items-center gap-3 px-4 py-2 rounded-lg border ${statusStyles[timeStatus]} transition-all duration-300`}>
      <Clock className="w-4 h-4 " />
      <div className="flex items-baseline gap-1 font-mono">
        <span className="text-sm font-semibold">{hours}</span>
        <span className="text-xs opacity-70">h</span>
        <span className="mx-0.5 opacity-70">:</span>
        <span className="text-sm font-semibold">{minutes}</span>
        <span className="text-xs opacity-70">m</span>
        <span className="mx-0.5 opacity-70">:</span>
        <span className="text-sm font-semibold">{seconds}</span>
        <span className="text-xs opacity-70">s</span>
      </div>
    </div>
  );
};

export default Stopwatch;