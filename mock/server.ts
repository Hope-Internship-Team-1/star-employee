import { courseList } from '../src/data/classes';
import type { Course, CourseChapter } from '../src/services/courses';

const PORT = Number(process.env.MOCK_PORT ?? 8787);

const purchases = new Set<string>();
const completions = new Map<string, Set<number>>();

function chaptersOf(course: Course): CourseChapter[] {
  return course.chapters;
}

function totalDuration(course: Course): number {
  return chaptersOf(course).reduce((sum, chapter) => sum + chapter.durationSeconds, 0);
}

function isFreePreview(course: Course, order: number): boolean {
  return course.priceIdr === 0 || order <= 2;
}

function summary(course: Course) {
  return {
    id: course.slug,
    title: course.title,
    description: course.summary,
    category: course.track,
    level: course.level,
    price: course.priceIdr,
    chapter_count: chaptersOf(course).length,
    cover_url: `https://i.ytimg.com/vi/${chaptersOf(course)[0]?.youtubeId}/hqdefault.jpg`,
    instructor: course.author,
    duration_seconds: totalDuration(course),
    highlights: course.highlights,
    language: 'en',
  };
}

function detail(course: Course) {
  return {
    ...summary(course),
    chapters: chaptersOf(course).map((chapter) => ({
      order: chapter.number,
      title: chapter.title,
      duration_seconds: chapter.durationSeconds,
      free_preview: isFreePreview(course, chapter.number),
      youtube_id: chapter.youtubeId,
      video_url: `https://www.youtube.com/embed/${chapter.youtubeId}`,
      channel: chapter.channel,
      summary: chapter.summary,
      transcript: chapter.transcript.map((cue) => ({ t_seconds: cue.t, text: cue.text })),
    })),
  };
}

function findCourse(id: string | undefined): Course | undefined {
  return courseList.find((course) => course.slug === id);
}

function accessPayload(course: Course) {
  const purchased = purchases.has(course.slug) || course.priceIdr === 0;
  const completed = [...(completions.get(course.slug) ?? new Set<number>())].sort((a, b) => a - b);
  const unlocked = purchased
    ? chaptersOf(course).map((chapter) => chapter.number)
    : chaptersOf(course)
        .filter((chapter) => isFreePreview(course, chapter.number))
        .map((chapter) => chapter.number);

  return {
    course_id: course.slug,
    purchased,
    unlocked_orders: unlocked,
    completed_orders: completed,
    last_order: completed.length ? completed[completed.length - 1] : null,
  };
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

function notFound(message: string): Response {
  return json({ error: message, code: 'not_found' }, 404);
}

const server = Bun.serve({
  port: PORT,
  async fetch(request) {
    const response = await handle(request);
    const headers = new Headers(response.headers);
    headers.set('Access-Control-Allow-Origin', request.headers.get('origin') ?? '*');
    headers.set('Access-Control-Allow-Credentials', 'true');
    headers.append('Vary', 'Origin');
    return new Response(response.body, { status: response.status, headers });
  },
});

async function handle(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
      });
    }

    if (path === '/' || path === '/health') {
      return json({ ok: true, service: 'career-classes-mock', courses: courseList.length, port: PORT });
    }

    if (request.method === 'GET' && path === '/courses') {
      const category = url.searchParams.get('category');
      const level = url.searchParams.get('level');
      const access = url.searchParams.get('access');

      const items = courseList
        .filter((course) => (category ? course.track === category : true))
        .filter((course) => (level ? course.level === level : true))
        .filter((course) =>
          access === 'free' ? course.priceIdr === 0 : access === 'paid' ? course.priceIdr > 0 : true,
        );

      return json({ total: items.length, items: items.map((course) => ({ ...summary(course), chapters: undefined })) });
    }

    if (request.method === 'GET' && path === '/users/me/courses') {
      const items = courseList
        .filter((course) => purchases.has(course.slug))
        .map((course) => {
          const payload = accessPayload(course);
          return {
            course_id: course.slug,
            purchased_at: new Date().toISOString(),
            completed_orders: payload.completed_orders,
            last_order: payload.last_order,
          };
        });
      return json({ items });
    }

    const detailMatch = path.match(/^\/courses\/([^/]+)$/);
    if (request.method === 'GET' && detailMatch) {
      const course = findCourse(detailMatch[1]);
      if (!course) return notFound(`course ${detailMatch[1]} not found`);
      return json(detail(course));
    }

    const accessMatch = path.match(/^\/courses\/([^/]+)\/access$/);
    if (request.method === 'GET' && accessMatch) {
      const course = findCourse(accessMatch[1]);
      if (!course) return notFound(`course ${accessMatch[1]} not found`);
      return json(accessPayload(course));
    }

    const purchaseMatch = path.match(/^\/courses\/([^/]+)\/purchase$/);
    if (request.method === 'POST' && purchaseMatch) {
      const course = findCourse(purchaseMatch[1]);
      if (!course) return notFound(`course ${purchaseMatch[1]} not found`);

      await new Promise((resolve) => setTimeout(resolve, 900));
      purchases.add(course.slug);

      return json({
        purchase_id: `poc_${course.slug}_${Date.now()}`,
        status: 'paid',
        course_id: course.slug,
        amount_idr: course.priceIdr,
        purchased_at: new Date().toISOString(),
      });
    }

    const completeMatch = path.match(/^\/courses\/([^/]+)\/chapters\/(\d+)\/complete$/);
    if (request.method === 'POST' && completeMatch) {
      const course = findCourse(completeMatch[1]);
      if (!course) return notFound(`course ${completeMatch[1]} not found`);

      const order = Number(completeMatch[2]);
      if (!chaptersOf(course).some((chapter) => chapter.number === order)) {
        return notFound(`chapter ${order} not found`);
      }

      const body = (await request
        .json()
        .catch(() => ({ completed: true }))) as { completed?: boolean };

      const completed = completions.get(course.slug) ?? new Set<number>();
      if (body.completed === false) completed.delete(order);
      else completed.add(order);
      completions.set(course.slug, completed);

      return json({
        course_id: course.slug,
        order,
        completed: completed.has(order),
        completed_orders: [...completed].sort((a, b) => a - b),
      });
    }

    return notFound(`no route for ${request.method} ${path}`);
}

const counts = {
  courses: courseList.length,
  chapters: courseList.reduce((sum, course) => sum + course.chapters.length, 0),
};

process.stdout.write(
  `career-classes mock API on http://localhost:${server.port}\n` +
    `  ${counts.courses} courses, ${counts.chapters} chapters\n` +
    `  GET  /courses · GET /courses/:id · GET /courses/:id/access\n` +
    `  POST /courses/:id/purchase · POST /courses/:id/chapters/:order/complete\n` +
    `  GET  /users/me/courses · GET /health\n`,
);
