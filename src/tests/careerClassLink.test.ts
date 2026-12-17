import { describe, expect, it } from 'vitest';
import { careerClassTarget } from '../lib/careerClassLink';

describe('careerClassTarget', () => {
  it('waits while the session is still checking', () => {
    expect(careerClassTarget(undefined, 'production-react-typescript')).toBeNull();
  });

  it('sends guests to login', () => {
    expect(careerClassTarget(null, 'production-react-typescript')).toBe('/login');
  });

  it('sends signed in users to the class detail page', () => {
    expect(careerClassTarget({ id: 'u1' }, 'production-react-typescript')).toBe(
      '/career-classes/production-react-typescript',
    );
  });
});
