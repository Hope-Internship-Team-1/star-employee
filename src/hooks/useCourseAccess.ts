import { useCallback, useEffect, useMemo, useState } from 'react';
import { FREE_CHAPTER_COUNT, getCourseAccess, usesRemoteApi } from '../services/courses';
import type { Course, CourseAccess } from '../services/courses';
import { useCourseProgress } from './useCourseProgress';

export interface CourseAccessState {
  purchased: boolean;
  completed: string[];
  isUnlocked: (order: number) => boolean;
  refresh: () => void;
}

export function useCourseAccess(course: Course | null | undefined): CourseAccessState {
  const local = useCourseProgress(course?.slug);
  const [remote, setRemote] = useState<CourseAccess | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!course || !usesRemoteApi()) return;
    let active = true;

    getCourseAccess(course).then((access) => {
      if (active) setRemote(access);
    });

    return () => {
      active = false;
    };
  }, [course, version]);

  const refresh = useCallback(() => setVersion((value) => value + 1), []);

  const purchased = local.purchased || Boolean(remote?.purchased);

  const completed = useMemo(() => {
    const ids = new Set(local.completed);
    (remote?.completedOrders ?? []).forEach((order) => {
      if (course) ids.add(`${course.slug}-${String(order).padStart(2, '0')}`);
    });
    return [...ids];
  }, [course, local.completed, remote]);

  const unlocked = useMemo(() => {
    if (!course) return new Set<number>();
    if (purchased) return new Set(course.chapters.map((chapter) => chapter.number));
    if (remote) return new Set(remote.unlockedOrders);
    return new Set(
      course.chapters
        .filter((chapter) => chapter.number <= FREE_CHAPTER_COUNT)
        .map((chapter) => chapter.number),
    );
  }, [course, purchased, remote]);

  return {
    purchased,
    completed,
    isUnlocked: (order: number) => unlocked.has(order),
    refresh,
  };
}
