"use client";

import { cn } from "@/lib/utils";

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
    <div className="flex items-center gap-0">
      {steps.map((step, index) => {
        const isCompleted = step.number < currentStep;
        const isCurrent = step.number === currentStep;
        const isLast = index === steps.length - 1;

        return (
          <div key={step.number} className="flex items-center flex-1">
            {/* Step Arrow */}
            <div className="relative flex-1">
              <div
                className={cn(
                  "relative flex h-12 items-center justify-start pl-6 pr-12 transition-all",
                  isCurrent && "bg-primary text-primary-foreground",
                  isCompleted && "bg-primary/80 text-primary-foreground",
                  !isCurrent && !isCompleted && "bg-muted text-muted-foreground"
                )}
                style={{
                  clipPath:   isLast
                    ? "polygon(0 0, 100% 0, 100% 100%, 0 100%)"
                    : "polygon(0 0, calc(100% - 20px) 0, 100% 50%, calc(100% - 20px) 100%, 0 100%, 20px 50%)",
                  marginLeft: index === 0 ? "0" : "-20px",
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-full border-2 text-sm font-semibold",
                      isCurrent && "border-primary-foreground bg-primary-foreground text-primary",
                      isCompleted && "border-primary-foreground bg-primary-foreground text-primary",
                      !isCurrent && !isCompleted && "border-muted-foreground/30 bg-background"
                    )}
                  >
                    {step.number}
                  </div>
                  <span className="text-sm font-medium whitespace-nowrap">
                    {step.title}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
