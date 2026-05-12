import { memo } from "react";
import { LucideIcon, ArrowUp, ArrowDown } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  gradient: string;
  iconBg?: string;
  iconColor?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  } | any;
  subtitle?: string;
}
const StatCard = memo(
  ({
  title,
  value,
  icon: Icon,
  gradient,
  iconBg,
  iconColor,
  trend,
  subtitle,
}: StatCardProps)=> {
  return (
    <div className="relative overflow-hidden bg-card border rounded-2xl p-6 hover:shadow-xl transition-all duration-300 group">
      {/* Gradient Background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-300`}></div>
      
      {/* Decorative Circle */}
      <div className={`absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br ${gradient} opacity-10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500`}></div>
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={`p-3 bg-gradient-to-br ${gradient} rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          {/* {trend && (
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
              trend.isPositive 
                ? 'bg-[#1F56A3]/10 text-[#1F56A3] dark:bg-[#1F56A3]/30 dark:text-[#1F56A3]' 
                : 'bg-[#BA2C2C]/10 text-[#BA2C2C] dark:bg-[#BA2C2C]/30 dark:text-[#BA2C2C]'
            }`}>
              {trend.isPositive ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
              {Math.abs(trend.value)}%
            </div>
          )} */}
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
          <p className="text-3xl font-bold text-foreground tracking-tight">{value}</p>
          {subtitle && (
            <p className="text-xs text-muted-foreground pt-1">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
});
export default StatCard;

