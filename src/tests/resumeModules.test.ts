import { describe, expect, it } from 'vitest';
import { RESUME_CONTENT_MODULES, contentModuleProgress } from '../lib/resumeModules';

describe('content modules', () => {
  it('counts 11 content modules', () => {
    expect(RESUME_CONTENT_MODULES).toHaveLength(11);
  });

  it('excludes version_history and upload_resume', () => {
    expect(RESUME_CONTENT_MODULES).not.toContain('version_history');
    expect(RESUME_CONTENT_MODULES).not.toContain('upload_resume');
  });
});

describe('contentModuleProgress', () => {
  it('ignores version_history reported by the API', () => {
    const progress = contentModuleProgress([
      { key: 'personal_information', status: 'filled' },
      { key: 'education', status: 'filled' },
      { key: 'version_history', status: 'filled' },
    ]);

    expect(progress.total).toBe(11);
    expect(progress.filled).toBe(2);
  });

  it('reports the missing modules', () => {
    const progress = contentModuleProgress([
      { key: 'personal_information', status: 'filled' },
      { key: 'education', status: 'empty' },
    ]);

    expect(progress.missing).toContain('education');
    expect(progress.missing).not.toContain('personal_information');
    expect(progress.filled + progress.missing.length).toBe(progress.total);
  });

  it('falls back to the local list when the API reports nothing', () => {
    const progress = contentModuleProgress([]);

    expect(progress.total).toBe(11);
    expect(progress.filled).toBe(0);
    expect(progress.missing).toHaveLength(11);
  });

  it('keeps the denominator at 11 for a partial API response', () => {
    const progress = contentModuleProgress([{ key: 'education', status: 'filled' }]);

    expect(progress.total).toBe(11);
    expect(progress.filled).toBe(1);
  });

  it('reaches 100% when every content module is filled', () => {
    const progress = contentModuleProgress(
      RESUME_CONTENT_MODULES.map((key) => ({ key, status: 'filled' })),
    );

    expect(progress.filled).toBe(11);
    expect(progress.missing).toHaveLength(0);
  });
});
