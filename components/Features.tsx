import { Button } from "@/components/ui/button";

const Features = () => {

  return (
    <section className="py-20 lg:py-32 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-blue-950 dark:via-purple-950 dark:to-pink-950">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div className="max-w-xl">
            <div className="inline-block mb-6">
              <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-4 py-2 rounded-full uppercase tracking-wide">
                STOCKIE OPERATION ACROSS THE WORLD
              </span>
            </div>

            <h2 className="mb-6 text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white leading-tight">
              We have best team <br />
              and best process
            </h2>

            <p className="mb-8 text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
              Yet bed any for travelling assistance indulgence unpleasing. Not thoughts all exercise blessing. Indulgence way everything joy.
            </p>

            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg rounded-lg transition-colors">
              Get Started
            </Button>
          </div>

          {/* Right - Timeline with curved path */}
          <div className="relative min-h-[600px]">
            {/* SVG Curved Path */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 600" fill="none">
              <path 
                d="M 50 50 Q 200 150, 100 300 T 300 550" 
                stroke="url(#gradient)" 
                strokeWidth="3" 
                fill="none"
                strokeDasharray="5,5"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>

            {/* Timeline Items */}
            <div className="relative space-y-32">
              {/* Item 1 */}
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg">
                  <div className="w-6 h-6 rounded-full bg-white"></div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 max-w-xs">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Project Discovery Call</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    From they fine john he give of rich he. They age and draw mrs like. Improving end distrusts may instantly.
                  </p>
                </div>
              </div>

              {/* Item 2 */}
              <div className="flex items-start gap-4 ml-auto max-w-md">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Project Discovery Call</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    He defective nor convinced residence own. Connection has put impossible own apartments boisterous.
                  </p>
                </div>
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                  <div className="w-6 h-6 rounded-full bg-white"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;