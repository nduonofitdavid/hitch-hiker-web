const About = () => {

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      data-nav-theme="light"
      className="relative rounded-t-[2rem] bg-white text-black sm:rounded-t-[2.5rem]"
    >
      <div
        className="
          mx-auto w-full max-w-[1200px]
          px-5 py-[clamp(72px,11vw,152px)]
          sm:px-8
          lg:px-12
        "
      >
        <div className="grid grid-cols-1 gap-y-[clamp(40px,7vw,88px)] lg:grid-cols-12">
          {/* Statement */}
          <h2
            id="about-heading"
            className="
              max-w-[16ch] text-balance
              text-[clamp(2.25rem,1.1rem+4.8vw,5.25rem)]
              font-semibold leading-[1.02] tracking-[-0.045em]
              lg:col-span-9
            "
          >
            Making public transport easier to navigate.
          </h2>

          {/* Explanation, stepped down and to the right on wide screens */}
          <div className="max-w-[34rem] space-y-5 lg:col-span-5 lg:col-start-8">
            <p className="text-[clamp(1.0625rem,0.95rem+0.5vw,1.375rem)] leading-[1.5] tracking-[-0.01em]">
              Getting around by public transport often means piecing together
              stops, connections, transfers and fares, especially in a city you
              don’t know well. Hitch Hiker brings all of that into one place.
            </p>

            <p className="text-[clamp(0.9375rem,0.9rem+0.2vw,1.0625rem)] leading-[1.7] text-black/60">
              Each journey is laid out stage by stage, from where to walk and
              board to where to transfer and get off, with time and fare
              alongside.
            </p>
          </div>

          {/* The route, and what it is built on */}
          <div className="lg:col-span-12">
            <p className="mt-7 max-w-[30ch] text-balance text-[clamp(1.25rem,1rem+1.2vw,2rem)] font-medium leading-[1.25] tracking-[-0.03em]">
              Built on transport data collected locally.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
