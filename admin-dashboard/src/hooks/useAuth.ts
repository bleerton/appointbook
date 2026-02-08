import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

export function useAuth() {
  const { user, isAuthenticated, isLoading, isOwner, login, logout, checkAuth } =
    useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return {
    user,
    isAuthenticated,
    isLoading,
    isOwner,
    login,
    logout,
  };
}

export function useRequireAuth() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, isOwner } = useAuthStore();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, isLoading, navigate]);

  return { isAuthenticated, isLoading, isOwner };
}

export function useRequireOwner() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, isOwner } = useAuthStore();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || !isOwner) {
        navigate('/login');
      }
    }
  }, [isAuthenticated, isLoading, isOwner, navigate]);

  return { isAuthenticated, isLoading, isOwner };
}
