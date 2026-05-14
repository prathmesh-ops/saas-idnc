import { useEffect } from 'react';

export function useNavigationTiming() {
  useEffect(() => {
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      // Log navigation timing in development
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Navigation Timing] Route transition took ${duration.toFixed(2)}ms`);
      }

      // Send to analytics in production
      if (process.env.NODE_ENV === 'production') {
        fetch('/api/analytics/navigation-timing', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            duration,
            path: window.location.pathname,
            timestamp: Date.now(),
          }),
          keepalive: true,
        }).catch((error) => {
          console.error('[Navigation Timing] Failed to send metrics:', error);
        });
      }
    };
  }, []);
}
