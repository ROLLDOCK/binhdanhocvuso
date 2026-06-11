import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { setNavigate } from './navigation';

/**
 * Đăng ký hàm `navigate` của React Router cho lớp `navigation` để code ngoài
 * React (axios) điều hướng được mà không cần `window.location`. Đặt trong Router.
 */
export function NavigationBridge() {
  const navigate = useNavigate();
  useEffect(() => {
    setNavigate((to, opts) => navigate(to, opts));
    return () => setNavigate(null);
  }, [navigate]);
  return null;
}
