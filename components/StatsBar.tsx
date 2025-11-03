const StatsBar = () => {
  const stats = [
    { value: "99.9%", label: "Uptime" },
    { value: "200ms", label: "Response Time" },
    { value: "10K+", label: "Active Users" },
    { value: "100%", label: "Compliance" },
  ];

  return (
    <section className="bg-primary py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="mb-1 text-3xl font-bold text-primary-foreground lg:text-4xl">
                {stat.value}
              </div>
              <div className="text-sm text-primary-foreground/80">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsBar;
