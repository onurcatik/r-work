import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCategories } from "@/features/category/hooks.js";
import { FreelancerCard, GigCard, CategoryCard } from "@/features/marketplace/components/index.js";
import { profileApi } from "@/features/profile/api.js";
import { projectApi } from "@/features/project/api.js";
import { gigApi } from "@/features/gig/api.js";
import { formatCurrency, formatName, getEntityId, getGigStartingPrice } from "@/shared/lib/formatters.js";
import { useAuthStore } from "@/state/auth-store.js";

function HomeSkeleton() {
  return (
    <div className="space-y-8">
      <div className="h-[420px] animate-pulse rounded-[40px] bg-white/80" />
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div className="h-40 animate-pulse rounded-[30px] bg-white/80" key={index} />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div className="h-[360px] animate-pulse rounded-[30px] bg-white/80" key={index} />
        ))}
      </div>
    </div>
  );
}

function HomeError({ onRetry }) {
  return (
    <div className="rounded-[32px] border border-red-200 bg-white p-8 shadow-sm">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-red-600">
        Home feed unavailable
      </p>
      <h2 className="mt-3 text-2xl font-semibold text-slate-950">
        Marketplace vitrinini yukleyemedik.
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
        Gigler, kategoriler ve freelancer kartlari backend'den okunuyor. Tekrar deneyerek
        feed'i yeniden isteyebilirsin.
      </p>
      <button
        className="mt-6 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        onClick={onRetry}
        type="button"
      >
        Retry
      </button>
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.session?.user);
  const [search, setSearch] = useState("");
  const categoriesQuery = useCategories({
    type: "general"
  });

  const homeQuery = useQuery({
    queryKey: ["home", "gig-first-marketplace", categoriesQuery.dataUpdatedAt],
    queryFn: async () => {
      const [gigsResponse, profilesResponse, projectsResponse] = await Promise.all([
        gigApi.list({ limit: 8, sort: "-orderCount" }),
        profileApi.list({ limit: 4, sort: "-ratingAverage" }),
        projectApi.list({ limit: 3, status: "open", sort: "-publishedAt" })
      ]);

      return {
        categories: (categoriesQuery.data || []).filter((category) => !category.parentId).slice(0, 6),
        gigs: gigsResponse?.data || [],
        freelancers: profilesResponse?.data || [],
        projects: projectsResponse?.data || []
      };
    },
    enabled: categoriesQuery.isSuccess
  });

  if (categoriesQuery.isLoading || homeQuery.isLoading) {
    return <HomeSkeleton />;
  }

  if (categoriesQuery.isError || homeQuery.isError) {
    return <HomeError onRetry={() => {
      categoriesQuery.refetch();
      homeQuery.refetch();
    }} />;
  }

  const { categories, gigs, freelancers, projects } = homeQuery.data;

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const nextUrl = search.trim()
      ? `/gigs?search=${encodeURIComponent(search.trim())}`
      : "/gigs";
    navigate(nextUrl);
  };

  return (
    <div className="space-y-8 pb-8">
      <section className="overflow-hidden rounded-[40px] border border-white/60 bg-[linear-gradient(135deg,#062b2b_0%,#0f766e_38%,#f3f7f6_100%)] shadow-[0_24px_80px_rgba(15,23,42,0.12)]">
        <div className="grid gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)] lg:px-12 lg:py-14">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.34em] text-emerald-100">
              Fiverr / Bionluk inspired gig-first flow
            </p>
            <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-tight text-white sm:text-5xl">
              Hazir freelance hizmetleri kesfet, satin al ve guvenli escrow ile ilerle.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-emerald-50/90 sm:text-lg">
              Ana odagi proje ilanlari degil, dogrudan satisa hazir gig kartlari ve guven
              veren freelancer profilleri olan modern bir freelance marketplace deneyimi.
            </p>

            <form className="mt-8 rounded-[28px] bg-white p-3 shadow-xl shadow-slate-950/10" onSubmit={handleSearchSubmit}>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  className="h-14 flex-1 rounded-[20px] border border-transparent bg-slate-50 px-5 text-sm text-slate-900 outline-none ring-0 placeholder:text-slate-400 focus:border-emerald-200 focus:bg-white"
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Hangi hizmete ihtiyacin var? Ornek: Shopify store, logo design, SEO audit"
                  value={search}
                />
                <button
                  className="h-14 rounded-[20px] bg-slate-950 px-6 text-sm font-semibold text-white transition hover:bg-slate-800"
                  type="submit"
                >
                  Search services
                </button>
              </div>
            </form>

            <div className="mt-6 flex flex-wrap gap-3">
              {(categories || []).slice(0, 5).map((category) => (
                <Link
                  className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-medium text-white/90 backdrop-blur transition hover:bg-white/20"
                  key={getEntityId(category)}
                  to={`/gigs?category=${encodeURIComponent(category.name)}`}
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-[34px] bg-white/92 p-6 shadow-2xl shadow-slate-950/10">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-emerald-700">
              Marketplace snapshot
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[24px] bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Popular services</p>
                <p className="mt-2 text-3xl font-semibold text-slate-950">{gigs.length}</p>
                <p className="mt-2 text-sm text-slate-500">Live gig cards from backend data</p>
              </div>
              <div className="rounded-[24px] bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Featured sellers</p>
                <p className="mt-2 text-3xl font-semibold text-slate-950">{freelancers.length}</p>
                <p className="mt-2 text-sm text-slate-500">Profile trust signals and ratings</p>
              </div>
            </div>

            <div className="mt-6 rounded-[28px] bg-emerald-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
                Client flow
              </p>
              <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-700">
                <li>1. Browse gigs and compare clear package pricing.</li>
                <li>2. Buy with escrow-backed checkout and live contract creation.</li>
                <li>3. Review delivery, request revisions or approve release.</li>
              </ul>
            </div>

            <div className="mt-4 rounded-[28px] bg-slate-950 p-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-300">
                Seller flow
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-200">
                Paketli hizmet olustur, guven sinyallerini profilinde goster ve siparisleri
                contract, payment ve review altyapisiyla yonet.
              </p>
              <Link
                className="mt-5 inline-flex rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
                to={user ? "/app/onboarding" : "/auth/register"}
              >
                Become a seller
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Top categories
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-950">
              Hizmet odakli kategoriler
            </h2>
          </div>
          <Link className="text-sm font-semibold text-emerald-700" to="/gigs">
            View all services
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {categories.length ? (
            categories.map((category) => (
              <CategoryCard category={category} key={getEntityId(category)} />
            ))
          ) : (
            <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-500">
              Demo fallback disabled. Categories will appear here once backend seed data is available.
            </div>
          )}
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Popular gigs
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-950">
              En cok ilgi goren hizmetler
            </h2>
          </div>
          <Link className="text-sm font-semibold text-emerald-700" to="/gigs?sort=-orderCount">
            Explore all gigs
          </Link>
        </div>

        {gigs.length ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {gigs.slice(0, 8).map((gig) => (
              <GigCard gig={gig} key={getEntityId(gig)} />
            ))}
          </div>
        ) : (
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            Henüz aktif gig yok. Backend seed data eklendiğinde ana vitrin burada dolacak.
          </div>
        )}
      </section>

      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
              Featured freelancers
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-950">
              Guven veren seller profilleri
            </h2>
          </div>
          <Link className="text-sm font-semibold text-emerald-700" to="/freelancers">
            Browse freelancers
          </Link>
        </div>

        {freelancers.length ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {freelancers.map((profile) => (
              <FreelancerCard key={getEntityId(profile)} profile={profile} />
            ))}
          </div>
        ) : (
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
            Aktif freelancer profili bulunamadi.
          </div>
        )}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[34px] border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            Buy faster
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-slate-950">
            Musteri icin net satin alma akisi
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Package clarity",
                copy: "Basic, Standard ve Premium paketleri net fiyat ve teslim suresiyle karsilastir."
              },
              {
                title: "Secure checkout",
                copy: "Escrow mantigi ve contract olusumu checkout aninda devreye girsin."
              },
              {
                title: "Review delivery",
                copy: "Teslimati onayla, revizyon iste veya dispute ac."
              }
            ].map((item) => (
              <div className="rounded-[24px] bg-slate-50 p-5" key={item.title}>
                <h3 className="text-lg font-semibold text-slate-950">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.copy}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[34px] border border-slate-200 bg-slate-950 p-8 text-white shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-300">
            Sell better
          </p>
          <h2 className="mt-3 text-3xl font-semibold">
            Freelancer icin daha guclu vitrin
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-300">
            Profil, review, response time ve paketli hizmet yapisi birlikte calisarak
            donusum odakli seller deneyimi sunar.
          </p>
          <div className="mt-6 space-y-3 text-sm leading-7 text-slate-200">
            <p>- Hizmet paketleriyle fiyat belirsizligi azalir.</p>
            <p>- Gig-first ana sayfa seller gorunurlugunu artirir.</p>
            <p>- Projects alanı korunur ama ikincil "Custom Jobs" akisi olur.</p>
          </div>
          <Link
            className="mt-6 inline-flex rounded-full bg-green-700 px-5 py-3 text-md font-semibold  transition hover:bg-slate-100 "
            to={user ? "/app/onboarding" : "/auth/register"}
          >
            Start selling services
          </Link>
        </div>
      </section>

      <section className="rounded-[34px] border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
              Secondary flow
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-950">
              Ozel is talepleri ve ilanlar
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
              Projects bolumu sistemde duruyor; ancak artik ana vitrin degil. Ozel kapsamli,
              teklif toplanan is talepleri icin ikincil bir alan olarak konumlandi.
            </p>
          </div>
          <Link className="text-sm font-semibold text-emerald-700" to="/jobs">
            Browse custom jobs
          </Link>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {projects.length ? (
            projects.map((project) => (
              <Link
                className="rounded-[28px] border border-slate-200 bg-slate-50 p-5 transition hover:border-slate-300 hover:bg-white"
                key={getEntityId(project)}
                to={`/jobs/${getEntityId(project)}`}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
                  Custom job request
                </p>
                <h3 className="mt-3 text-lg font-semibold text-slate-950">{project.title}</h3>
                <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-600">
                  {project.description}
                </p>
                <div className="mt-5 flex items-center justify-between gap-4 text-sm text-slate-500">
                  <span>{project.experienceLevel || "Intermediate"}</span>
                  <span>
                    {formatCurrency(project.fixedPrice || project.budgetRange?.min || 0)}
                  </span>
                </div>
              </Link>
            ))
          ) : (
            <div className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50 p-8 text-sm text-slate-500">
              Ozel ilanlar backend'de yayinlandiginda burada listelenecek.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
