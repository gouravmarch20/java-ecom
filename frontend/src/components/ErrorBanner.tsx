export default function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-lg my-4">
      <span className="font-semibold">Error: </span>{message}
    </div>
  )
}
