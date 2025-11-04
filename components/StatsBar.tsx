const StatsBar = () => {
  const companies = [
    { name: "OpenZeppelin", logo: "🔷" },
    { name: "ORACLE", logo: "🔴" },
    { name: "MORPHEUS", logo: "🔵" },
    { name: "SAMSUNG", logo: "⚫" },
    { name: "monday.com", logo: "🟡" },
    { name: "segment", logo: "🟢" },
    { name: "PROTONET", logo: "🟣" },
  ];

  return (
    <section className="bg-white dark:bg-gray-900 py-16 border-y border-gray-200 dark:border-gray-800">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
            Over 32k+ software <span className="text-gray-600 dark:text-gray-400">businesses growing with AR Shakir</span>
          </h3>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-12 lg:gap-16">
          {companies.map((company, index) => (
            <div key={index} className="flex items-center gap-2 opacity-60 hover:opacity-100 transition-opacity">
              <span className="text-2xl">{company.logo}</span>
              <span className="text-lg font-semibold text-gray-700 dark:text-gray-300">{company.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsBar;
