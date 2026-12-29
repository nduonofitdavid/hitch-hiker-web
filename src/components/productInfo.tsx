import plannerPhone from "../assets/images/landing/phone-planner.webp";
import routePhone from "../assets/images/landing/phone-route.webp";
import tripsPhone from "../assets/images/landing/phone-trips.webp";

// Below the desktop breakpoint the cards stack over each other while scrolling,
// each one resting a little lower than the last.
const productFeatures = [
  {
    image: plannerPhone,
    title: "Plan a journey",
    description: "Choose a starting point and destination to explore available journeys, by transit or by car.",
    alt: "Hitch Hiker on an iPhone, planning a journey from Duste Junction to APDC Estate After Kubwa",
    card: "top-[100px] bg-tint text-midnight",
    text: "text-midnight/75",
  },
  {
    image: routePhone,
    title: "Review your route",
    description: "See your stops, transfers and walking connections, with the fare before you set off.",
    alt: "Hitch Hiker on an iPhone, showing the route to Arab Junction Kubwa with its steps and fare",
    card: "top-[116px] bg-hitch text-white",
    text: "text-white/88",
  },
  {
    image: tripsPhone,
    title: "View past trips",
    description: "Revisit previous journeys, what you spent and how far you went, whenever you need them.",
    alt: "Hitch Hiker on an iPhone, showing past trips and travel totals",
    card: "top-[132px] bg-leaf text-white",
    text: "text-white/92",
  },
] as const;

const ProductInfo = () => (
  <section
    id="product-info"
    aria-labelledby="product-heading"
    data-nav-theme="light"
    className="bg-white px-8 py-[120px] text-midnight"
  >
    <div className="landing-container flex flex-col gap-14">
      <div className="flex max-w-[760px] flex-col gap-4">
        <span className="text-xs leading-[1.21] min-[521px]:text-[15px] min-[521px]:leading-[1.21] font-bold tracking-[.1em] text-hitch uppercase">The app</span>
        <h2 id="product-heading" className="landing-heading">
          Plan, review and revisit journeys.
        </h2>
      </div>

      <div className="grid gap-5 desktop:grid-cols-3 desktop:gap-6">
        {productFeatures.map((feature) => (
          <figure
            key={feature.title}
            className={`sticky flex min-h-[540px] flex-col overflow-clip rounded-[32px] sm:min-h-[500px] sm:flex-row desktop:static desktop:min-h-[600px] desktop:flex-col ${feature.card}`}
          >
            <figcaption className="flex flex-col gap-2 px-8 pt-8 sm:flex-1 sm:justify-center sm:p-10 desktop:flex-none desktop:justify-start desktop:px-8 desktop:pt-8 desktop:pb-0">
              <span className="font-heading text-[21px] leading-[1.21] min-[521px]:text-[26px] min-[521px]:leading-[1.21] font-semibold tracking-[-0.02em]">{feature.title}</span>
              <span className={`text-[15px] leading-normal min-[521px]:text-[17px] min-[521px]:leading-normal ${feature.text}`}>{feature.description}</span>
            </figcaption>
            <div className="flex flex-1 items-end justify-center pt-8 pb-9 sm:items-center sm:py-9 desktop:items-end desktop:pt-8">
              <img
                src={feature.image}
                alt={feature.alt}
                width="868"
                height="1736"
                loading="lazy"
                decoding="async"
                className="block h-[440px] w-auto max-w-none desktop:h-[520px]"
              />
            </div>
          </figure>
        ))}
      </div>
    </div>
  </section>
);

export default ProductInfo;
