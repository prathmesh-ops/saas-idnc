import { ReactNode } from 'react';
import { DNCNavbar } from './Navbar';
import { DNCFooter } from './Footer';
import { useBranding } from '@/app/dnc/BrandingContext';

export function DNCLayout({ children }: { children: ReactNode }) {
  const { branding } = useBranding();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-900 to-slate-950">
      <style jsx global>{`
        :root {
          --primary-color: ${branding?.primaryColor || '#8b5cf6'};
          --primary-hover: ${branding?.primaryColor ? `${branding.primaryColor}CC` : '#8b5cf6CC'};
          --secondary-color: ${branding?.secondaryColor || '#06b6d4'};
        }
        
        .bg-primary {
          background-color: var(--primary-color);
        }
        
        .bg-primary-hover:hover {
          background-color: var(--primary-hover);
        }
        
        .text-primary {
          color: var(--primary-color);
        }
        
        .border-primary {
          border-color: var(--primary-color);
        }
        
        .bg-gradient-primary {
          background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
        }
        
        .text-gradient-primary {
          background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>
      
      <DNCNavbar />
      
      <main className="flex-grow">
        {children}
      </main>
      
      <DNCFooter />
    </div>
  );
}
