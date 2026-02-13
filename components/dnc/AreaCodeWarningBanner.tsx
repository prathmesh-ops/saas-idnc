"use client";

import { AlertTriangle, ExternalLink } from "lucide-react";

interface AreaCodeWarningBannerProps {
    phoneNumber: string;
}

export function AreaCodeWarningBanner({ phoneNumber }: AreaCodeWarningBannerProps) {
    return (
        <div className="bg-amber-50 border-l-4 border-amber-500 rounded-lg p-4 mb-6 shadow-sm">
            <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                    <AlertTriangle className="h-6 w-6 text-amber-600" />
                </div>
                <div className="flex-1">
                    <h3 className="text-sm font-semibold text-amber-900 mb-1">
                        Area Code Not Supported by IDNC
                    </h3>
                    <p className="text-sm text-amber-800 leading-relaxed">
                        This number (<span className="font-medium">{phoneNumber}</span>) is outside the National Do Not Call list we have access to.
                        You <span className="font-semibold">must verify this number directly</span> at the official National DNC Registry before making any calls.
                    </p>
                    <a
                        href="https://www.donotcall.gov/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 mt-3 text-sm font-medium text-amber-900 hover:text-amber-700 transition-colors"
                    >
                        <span>Verify at donotcall.gov</span>
                        <ExternalLink className="h-4 w-4" />
                    </a>
                </div>
            </div>

            {/* Supported Area Codes Info */}
            <div className="mt-4 pt-4 border-t border-amber-200">
                <p className="text-xs text-amber-700">
                    <span className="font-semibold">Supported IDNC Area Codes:</span> 480, 623, 602, 928, 520
                </p>
            </div>
        </div>
    );
}
