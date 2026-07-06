import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore, useThemeStore, useSidebarStore } from '@/stores';
import { act } from '@testing-library/react';

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
  });

  it('starts with unauthenticated state', () => {
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
  });

  it('sets auth state correctly', () => {
    const mockUser = { _id: '1', id: '1', firstName: 'John', lastName: 'Doe', email: 'john@test.com', role: 'developer' as const } as any;

    act(() => {
      useAuthStore.getState().setAuth(mockUser, 'access-token', 'refresh-token');
    });

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.user?.firstName).toBe('John');
    expect(state.accessToken).toBe('access-token');
    expect(state.refreshToken).toBe('refresh-token');
  });

  it('clears state on logout', () => {
    act(() => {
      useAuthStore.getState().setAuth({ firstName: 'Jane' } as any, 'token1', 'token2');
      useAuthStore.getState().logout();
    });

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
  });

  it('updates user without affecting tokens', () => {
    act(() => {
      useAuthStore.getState().setAuth({ firstName: 'Original' } as any, 'token1', 'token2');
      useAuthStore.getState().setUser({ firstName: 'Updated' } as any);
    });

    const state = useAuthStore.getState();
    expect(state.user?.firstName).toBe('Updated');
    expect(state.accessToken).toBe('token1');
  });

  it('updates tokens without affecting user', () => {
    act(() => {
      useAuthStore.getState().setAuth({ firstName: 'User' } as any, 'old-access', 'old-refresh');
      useAuthStore.getState().setTokens('new-access', 'new-refresh');
    });

    const state = useAuthStore.getState();
    expect(state.user?.firstName).toBe('User');
    expect(state.accessToken).toBe('new-access');
    expect(state.refreshToken).toBe('new-refresh');
  });
});

describe('useThemeStore', () => {
  beforeEach(() => {
    useThemeStore.setState({ theme: 'dark' });
    document.documentElement.classList.add('dark');
  });

  it('starts with dark theme', () => {
    expect(useThemeStore.getState().theme).toBe('dark');
  });

  it('toggles between dark and light', () => {
    act(() => { useThemeStore.getState().toggleTheme(); });
    expect(useThemeStore.getState().theme).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    act(() => { useThemeStore.getState().toggleTheme(); });
    expect(useThemeStore.getState().theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('sets theme directly', () => {
    act(() => { useThemeStore.getState().setTheme('light'); });
    expect(useThemeStore.getState().theme).toBe('light');
  });
});

describe('useSidebarStore', () => {
  beforeEach(() => {
    useSidebarStore.setState({ isCollapsed: false, isMobileOpen: false });
  });

  it('starts with expanded sidebar', () => {
    expect(useSidebarStore.getState().isCollapsed).toBe(false);
    expect(useSidebarStore.getState().isMobileOpen).toBe(false);
  });

  it('toggles collapsed state', () => {
    act(() => { useSidebarStore.getState().toggle(); });
    expect(useSidebarStore.getState().isCollapsed).toBe(true);

    act(() => { useSidebarStore.getState().toggle(); });
    expect(useSidebarStore.getState().isCollapsed).toBe(false);
  });

  it('sets mobile open state', () => {
    act(() => { useSidebarStore.getState().setMobileOpen(true); });
    expect(useSidebarStore.getState().isMobileOpen).toBe(true);

    act(() => { useSidebarStore.getState().setMobileOpen(false); });
    expect(useSidebarStore.getState().isMobileOpen).toBe(false);
  });
});
