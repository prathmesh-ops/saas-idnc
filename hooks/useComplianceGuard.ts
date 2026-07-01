import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { needsPasswordReset } from '@/hooks/usePasswordResetGuard';

/**
 * Hook to guard protected routes and ensure users with pending compliance
 * terms are redirected to the compliance acceptance page.
 * 
 * This prevents users from accessing any protected pages until they have
 * accepted all required compliance terms.
 */
export function useComplianceGuard() {
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // Skip check for allowed paths
        const allowedPaths = [
            '/dnc/login',
            '/dnc/signup',
            '/dnc/forgot-password',
            '/dnc/change-password',
            '/dnc/agent/terms-acceptance',
            '/dnc/admin/compliance-terms', // Allow admins to manage compliance
        ];

        // Don't redirect if already on an allowed path
        if (allowedPaths.some(path => pathname.startsWith(path))) {
            return;
        }

        // Password reset takes priority over compliance acceptance
        if (needsPasswordReset()) {
            return;
        }

        // Check compliance status from localStorage
        const userAcceptedAllTerms = localStorage.getItem('user_accepted_all_terms');
        const pendingTermsCount = localStorage.getItem('pending_terms_count');

        // If user has pending compliances, redirect to compliance page
        if (userAcceptedAllTerms === 'false' && pendingTermsCount && parseInt(pendingTermsCount) > 0) {
            console.log('[ComplianceGuard] Redirecting to compliance page - pending terms:', pendingTermsCount);
            router.replace('/dnc/agent/terms-acceptance');
        }
    }, [pathname, router]);
}
