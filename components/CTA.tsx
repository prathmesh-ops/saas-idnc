import { Button } from "@/components/ui/button";

const CTA = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl rounded-2xl bg-primary px-8 py-16 text-center lg:px-16">
          <h2 className="mb-4 text-3xl font-bold text-primary-foreground lg:text-5xl">
            Ready to get started?
          </h2>
          <p className="mb-8 text-lg text-primary-foreground/90">
            Join thousands of companies using DataCall to stay compliant and <br className="hidden lg:block" />
            protect their business.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              size="lg"
              variant="secondary"
              className="w-full bg-background text-foreground hover:bg-background/90 sm:w-auto"
            >
              Start Free Trial
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full border-2 border-primary-foreground bg-transparent text-primary-foreground hover:bg-primary-foreground/10 sm:w-auto"
            >
              Contact Sales
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
