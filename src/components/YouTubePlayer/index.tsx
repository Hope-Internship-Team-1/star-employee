export default function YouTubePlayer({
  videoId,
  startAt = 0,
  title,
}: {
  videoId: string;
  startAt?: number;
  title: string;
}) {
  const start = Math.max(0, Math.floor(startAt));
  const query = new URLSearchParams({ rel: '0', modestbranding: '1', playsinline: '1' });
  if (start > 0) {
    query.set('start', String(start));
    query.set('autoplay', '1');
  }

  return (
    <div className="overflow-hidden rounded-card border border-outline bg-deep-ink">
      <iframe
        key={`${videoId}-${start}`}
        src={`https://www.youtube.com/embed/${videoId}?${query.toString()}`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        className="aspect-video w-full border-0"
      />
    </div>
  );
}
