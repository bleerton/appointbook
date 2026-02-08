import { useCallback } from 'react';

interface ToastOptions {
  title?: string;
  description?: string;
  variant?: 'default' | 'success' | 'error' | 'warning';
}

export function useToast() {
  const toast = useCallback((options: ToastOptions) => {
    // Simple console-based toast implementation
    // In a production app, this would integrate with a real toast library
    const message = `${options.title || ''} ${options.description || ''}`.trim();
    console.log(`[${options.variant?.toUpperCase() || 'INFO'}] ${message}`);
  }, []);

  return { toast };
}
