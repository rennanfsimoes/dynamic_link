export function Loading({ title }: { title?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900"></div>
      <span>{title}</span>
    </div>
  );
}
