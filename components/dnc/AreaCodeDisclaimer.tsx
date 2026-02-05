import { AlertTriangle, ExternalLink, X } from "lucide-react";
import { useState } from "react";

interface AreaCodeDisclaimerProps {
  phoneNumber?: string;
  className?: string;
}

export function AreaCodeDisclaimer({ phoneNumber, className = "" }: AreaCodeDisclaimerProps) {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className={`bg-amber-50 border-l-4 border-amber-400 p-4 rounded-lg shadow-md ${className}`}>
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <AlertTriangle className="h-5 w-5 text-amber-600" />
        </div>
        <div className="ml-3 flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-sm font-medium text-amber-800">
                Outside Supported Area Code
              </h3>
              <div className="mt-2 text-sm text-amber-700">
                <p>
                  This number is outside the National Do Not Call list we have access to. 
                  Due to this, you are required to{" "}
                  <a
                    href="https://www.donotcall.gov/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-amber-800 underline hover:text-amber-900 font-medium"
                  >
                    go to https://www.donotcall.gov/
                    <ExternalLink className="ml-1 h-3 w-3" />
                  </a>{" "}
                  and verify this number directly.
                </p>
                {phoneNumber && (
                  <p className="mt-1 font-medium">
                    Number: {phoneNumber}
                  </p>
                )}
              </div>
            </div>
            {/* Note: Not making it dismissible as per requirements */}
          </div>
        </div>
      </div>
    </div>
  );
}
