import SnakeGame from '@/components/SnakeGame';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="text-3xl font-bold mb-6">AI Canvas - Snake Game</h1>
      <SnakeGame />
    </div>
  );
}
