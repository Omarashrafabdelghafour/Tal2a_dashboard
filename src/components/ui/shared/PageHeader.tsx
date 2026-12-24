interface PageHeaderProps {
  title?: string;
  description?: string;
}

export const PageHeader = ({ title, description }: PageHeaderProps) => {
  return (
    <div>
      {title && <h1 className="text-2xl font-bold">{title}</h1>}
      {description && (
        <p className="text-[13px] text-muted-foreground">{description}</p>
      )}
    </div>
  );
};
