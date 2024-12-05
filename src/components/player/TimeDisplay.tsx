import { Slider } from "@/components/ui/slider";

interface TimeDisplayProps {
  currentTime: number;
  duration: number;
  onTimeChange: (value: number[]) => void;
  formatTime: (seconds: number) => string;
}

export const TimeDisplay = ({
  currentTime,
  duration,
  onTimeChange,
  formatTime,
}: TimeDisplayProps) => {
  return (
    <div className="flex-1">
      <Slider
        value={[currentTime]}
        max={duration}
        step={1}
        onValueChange={onTimeChange}
        className="my-2"
      />
      <div className="flex justify-between text-sm text-gray-500">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
};