"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, User, Mail, Phone, Building, Calendar, Shield, Settings, User2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ComingSoonFeature({ 
  title = "Feature Coming Soon", 
  description = "This feature is currently under development and will be available soon.",
  icon = Settings 
}: { 
  title?: string; 
  description?: string; 
  icon?: React.ComponentType<{ className?: string }>;
}) {
  const router = useRouter();

  return (
    <div className="h-full bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6">
        {/* Icon */}
        <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
          <User2Icon className="w-10 h-10 text-white" />
        </div>
        
        {/* Content */}
        <div className="space-y-4">
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          <p className="text-gray-600 leading-relaxed">{description}</p>
        </div>
        
        {/* Back Button */}
        {/* <Button 
          onClick={() => router.back()}
          className="w-full sm:w-auto"
          variant="outline"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Go Back
        </Button> */}
        
        {/* Additional Info */}
        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-700">
            <strong>Stay tuned!</strong> We're working hard to bring you this feature.
          </p>
        </div>
      </div>
    </div>
  );
}
