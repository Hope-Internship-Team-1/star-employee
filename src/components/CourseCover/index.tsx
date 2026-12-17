import { useState } from 'react';
import { StarIcon } from '../Icon';
import type { Course } from '../../services/courses';

export default function CourseCover({
  course,
  className = '',
}: {
  course: Course;
  className?: string;
}) {
  const [highResFailed, setHighResFailed] = useState(false);
  const [originalFailed, setOriginalFailed] = useState(false);
  const original = course.coverUrl;
  const highRes = original?.replace('hqdefault', 'maxresdefault');
  const useHighRes = Boolean(highRes) && !highResFailed;
  const src = useHighRes ? highRes : original;
  const showImage = Boolean(src) && !(useHighRes ? highResFailed : originalFailed);

  return (
    <div
      className={`relative overflow-hidden bg-[radial-gradient(120%_110%_at_18%_8%,#f8efe4_0%,#d7c4a5_48%,#9d7b58_100%)] ${className}`}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          width={1280}
          height={720}
          loading="lazy"
          onError={() => {
            if (useHighRes) setHighResFailed(true);
            else setOriginalFailed(true);
          }}
          className="h-full w-full object-cover transition-transform duration-500 ease-paper group-hover:scale-[1.03]"
        />
      ) : (
        <div aria-hidden="true" className="absolute inset-0">
          <span className="absolute -right-10 -top-10 text-[#faf7f2]/25">
            <StarIcon size={220} />
          </span>
          <span className="absolute bottom-5 left-6 font-display text-[clamp(64px,8vw,130px)] font-medium leading-none tracking-[-0.08em] text-[#faf7f2]/90">
            {course.title.en.slice(0, 1)}
          </span>
        </div>
      )}
    </div>
  );
}
