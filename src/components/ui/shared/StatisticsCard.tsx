interface StatisticsCardProps {
  title:string;
  value:number;
  currency?:string;
  description?:string;
  percentage?:number;
}

export const StatisticsCard = ({ title, value, currency, description, percentage }: StatisticsCardProps) => {
  return (
    <div className="flex flex-col flex-1 p-4 rounded-xl border shadow-sm">
      <h3 className="text-xs text-[#6B7280] font-semibold">{title}</h3>
      <span className="text-2xl font-bold">
        {currency && <span className="text-2xl">{currency}</span>} {value.toLocaleString()}
      </span>
      <div className="flex items-center gap-2 text-[11px]">
      {percentage !== undefined && (
        <p className={` font-medium ${percentage >= 0 ? 'text-green-500' : 'text-red-500'}`}>
          {percentage >= 0 ? '+' : ''}{percentage.toFixed(2)}%
        </p>
      )}
      {description && <p className="text-muted-foreground">{description}</p>}
      </div>
    </div>
  )
}

