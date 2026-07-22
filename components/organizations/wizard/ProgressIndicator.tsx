"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

const steps = [
  { number: 1, title: "Basic Info" },
  { number: 2, title: "Admin Setup" },
  { number: 3, title: "Branding & Theme" },
  { number: 4, title: "Provisioning" },
  { number: 5, title: "Review & Confirm" },
];

export function ProgressIndicator({ currentStep, totalSteps }: ProgressIndicatorProps) {
  return (
    <div className="flex items-center justify-between mb-8">
      {steps.map((step, index) => {
        const isCompleted = step.number < currentStep;
        const isCurrent = step.number === currentStep;

        return (
          <div key={step.number} className="flex items-center flex-1">
            {/* Step Circle */}
            <div className="flex flex-col items-center flex-1">
              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-full font-semibold transition-all duration-300 shadow-lg",
                  isCurrent && "bg-gradient-to-br from-primary to-purple-600 text-white scale-110 ring-4 ring-primary/20",
                  isCompleted && "bg-emerald-500 text-white",
                  !isCurrent && !isCompleted && "bg-muted text-muted-foreground border-2 border-border"
                )}
              >
                {isCompleted ? (
                  <Check className="h-6 w-6" />
                ) : (
                  <span className="text-lg">{step.number}</span>
                )}
              </div>
              <span className={cn(
                "mt-2 text-sm font-medium text-center whitespace-nowrap transition-colors",
                isCurrent && "text-primary font-semibold",
                isCompleted && "text-emerald-600 dark:text-emerald-400",
                !isCurrent && !isCompleted && "text-muted-foreground"
              )}>
                {step.title}
              </span>
            </div>

            {/* Connector Line */}
            {index < steps.length - 1 && (
              <div className="flex-1 h-1 mx-2 -mt-6">
                <div className={cn(
                  "h-full transition-all duration-300",
                  isCompleted 
                    ? "bg-gradient-to-r from-emerald-500 to-primary" 
                    : "bg-muted"
                )} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
