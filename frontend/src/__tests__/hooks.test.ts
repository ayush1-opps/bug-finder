import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useDebounce, useHasMounted, useCopyToClipboard } from '@/hooks';

describe('useDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('returns initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('hello', 500));
    expect(result.current).toBe('hello');
  });

  it('debounces value updates', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      { initialProps: { value: 'initial' } }
    );

    rerender({ value: 'updated' });
    expect(result.current).toBe('initial');

    act(() => { vi.advanceTimersByTime(500); });
    expect(result.current).toBe('updated');
  });

  it('cancels previous timer on rapid changes', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: 'a' } }
    );

    rerender({ value: 'ab' });
    act(() => { vi.advanceTimersByTime(100); });
    rerender({ value: 'abc' });
    act(() => { vi.advanceTimersByTime(100); });
    rerender({ value: 'abcd' });

    expect(result.current).toBe('a');

    act(() => { vi.advanceTimersByTime(300); });
    expect(result.current).toBe('abcd');
  });
});

describe('useHasMounted', () => {
  it('returns true after mount', () => {
    const { result } = renderHook(() => useHasMounted());
    expect(result.current).toBe(true);
  });
});

describe('useCopyToClipboard', () => {
  it('copies text and resets after timeout', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    const { result } = renderHook(() => useCopyToClipboard());

    expect(result.current[0]).toBe(false);

    await act(async () => {
      result.current[1]('test text');
    });

    expect(writeText).toHaveBeenCalledWith('test text');
    expect(result.current[0]).toBe(true);

    act(() => { vi.advanceTimersByTime(2000); });
    expect(result.current[0]).toBe(false);
  });
});
