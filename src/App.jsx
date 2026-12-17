import { BookingInfo, InfoLinks, CardBrands, pages, rate } from "./BookingInfo";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import AOS from "aos";
import imagePreviews from "./data/imagePreviews.json";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, FreeMode, Pagination } from "swiper/modules";
import {
  photos,
  tours,
  destinations,
  gallery,
  reviews,
  faqs,
  mapPoints,
} from "./data/content";
import {
  autumnTourDays,
  autumnTourDepartures,
  autumnTourExclusions,
  autumnTourId,
  autumnTourInclusions,
  autumnTourQuestions,
  autumnTourUrl,
} from "./data/autumnTour";
import kyrgyzstanOutline from "./data/kyrgyzstan-outline-detailed.json";

const publicFile = (path) => `${import.meta.env.BASE_URL}${path}`;
const asset = (filename) => publicFile(`assets/${filename}`);

const BRAND_MARK = asset("kyrgyzest-brand-mark.png");
const OSHKA_LOGO = asset("oshka-logo.svg");
const PHONE = "996551057666";
const SITE = "https://kyrgyzest.com/";
const socials = {
  whatsapp: `https://wa.me/${PHONE}`,
  instagram: "https://www.instagram.com/kyrgyzest.tours/",
};
const nav = [
  ["Tours", "#tours"],
  ["Destinations", "#destinations"],
  ["About us", "#about"],
  ["Gallery", "#gallery"],
  ["Reviews", "#reviews"],
  ["FAQ", "#faq"],
];
function BrandLogo({ white = false }) {
  return (
    <svg
      className={white ? "brand-logo brand-logo-white" : "brand-logo"}
      viewBox="0 0 244 58"
      preserveAspectRatio="xMinYMid meet"
      role="img"
      aria-label="Kyrgyzest Tours"
    >
      <svg y="4" width="117" height="50" viewBox="755 879 2490 1065" overflow="hidden">
        <image href={BRAND_MARK} width="4000" height="4000" />
      </svg>
      <svg x="129" y="10.2" width="115" height="37.6" viewBox="525 2159 2950 965" overflow="hidden">
        <image href={BRAND_MARK} width="4000" height="4000" />
      </svg>
    </svg>
  );
}

function I({ name, className = "" }) {
  return <i aria-hidden="true" className={`ri-${name} ${className}`} />;
}
function getImagePreview(src) {
  const prefix = `${import.meta.env.BASE_URL}assets/`;
  return src?.startsWith(prefix) ? imagePreviews[src.slice(prefix.length)] : undefined;
}

function previewUrl(preview) {
  return `data:image/webp;base64,${preview[2]}`;
}

function ImageWithFallback({ src, ...props }) {
  return <ProgressiveImage key={src} src={src} {...props} />;
}

function ProgressiveImage({
  src,
  alt = "",
  className = "",
  style = {},
  loading = "lazy",
  ...imageProps
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const preview = getImagePreview(src);
  return failed ? (
    <div
      role="img"
      aria-label={`${alt} — original photograph unavailable`}
      className={`image-fallback ${className}`}
      style={style}
    >
      <I name="image-line" className="text-3xl" />
      <span>Image temporarily unavailable</span>
    </div>
  ) : (
    <img
      {...imageProps}
      src={src}
      alt={alt}
      className={`progressive-image ${loaded ? "is-loaded" : "is-pending"} ${className}`}
      style={preview && !loaded ? { ...style, "--photo-preview": `url(${previewUrl(preview)})` } : style}
      loading={loading}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
    />
  );
}
function Button({
  children,
  variant = "brand",
  className = "",
  icon = "arrow-right-up-line",
  onClick,
  href,
  type = "button",
  target,
}) {
  const cls = `ui-button ${variant === "brand" ? "ui-button-brand" : variant === "light" ? "ui-button-light" : variant === "ghost" ? "ui-button-ghost" : "ui-button-outline"} ${className}`;
  const contents = (
    <>
      <span>{children}</span>
      {icon && <I name={icon} className="text-lg" />}
    </>
  );
  return href ? (
    <a
      className={cls}
      href={href}
      target={target}
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
    >
      {contents}
    </a>
  ) : (
    <button type={type} className={cls} onClick={onClick}>
      {contents}
    </button>
  );
}
function Eyebrow({ children, light = false }) {
  return (
    <div className={`eyebrow ${light ? "eyebrow-light" : ""}`}>
      <span className="eyebrow-mark" />
      {children}
    </div>
  );
}
function SectionHeading({ eyebrow, title, desc, action, light = false }) {
  return (
    <div className="section-heading" data-aos="fade-up">
      <div>
        {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
        <h2 className={`section-title ${light ? "text-white" : ""}`}>
          {title}
        </h2>
        {desc && (
          <p className={`section-description ${light ? "text-white/65" : ""}`}>
            {desc}
          </p>
        )}
      </div>
      {action && <div className="section-action">{action}</div>}
    </div>
  );
}

function Header({ openBooking, homePath = "", alwaysSticky = false }) {
  const [scrolled, setScrolled] = useState(false),
    [mobile, setMobile] = useState(false);
  const menuToggleRef = useRef(null);
  useEffect(() => {
    if (alwaysSticky) return;
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [alwaysSticky]);
  useEffect(() => {
    if (!mobile) return;

    const previousOverflow = document.body.style.overflow;
    const desktop = window.matchMedia("(min-width: 1051px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMobile(false);
    };
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      setMobile(false);
      menuToggleRef.current?.focus();
    };
    document.body.style.overflow = "hidden";
    desktop.addEventListener("change", closeOnDesktop);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener("change", closeOnDesktop);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobile]);
  return (
    <header className={`site-header ${alwaysSticky || scrolled ? "is-scrolled" : ""}`}>
      <div className="header-inner max-container">
        <a
          href={`${homePath}#home`}
          className="header-logo"
          aria-label="Kyrgyzest Tours home"
          onClick={() => setMobile(false)}
        >
          <BrandLogo />
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {nav.map(([l, h]) => (
            <a href={`${homePath}${h}`} key={h}>
              {l}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <a
            href={socials.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="header-chat"
            aria-label="Contact on WhatsApp"
          >
            <I name="whatsapp-line" />
          </a>
          <button className="header-contact" onClick={openBooking}>
            Plan a trip <I name="arrow-right-up-line" />
          </button>
          <button
            ref={menuToggleRef}
            type="button"
            className="mobile-toggle"
            aria-label={mobile ? "Close menu" : "Open menu"}
            aria-expanded={mobile}
            aria-controls={mobile ? "mobile-menu" : undefined}
            onClick={() => setMobile((v) => !v)}
          >
            <span className="mobile-toggle-icon" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>
      {mobile && (
        <>
          <div
            className="mobile-menu-backdrop"
            aria-hidden="true"
            onClick={() => {
              setMobile(false);
              menuToggleRef.current?.focus();
            }}
          />
          <div className="mobile-drawer" id="mobile-menu">
            <nav aria-label="Mobile navigation">
              {nav.map(([label, href]) => (
                <a href={`${homePath}${href}`} key={href} onClick={() => setMobile(false)}>
                  {label}
                  <span aria-hidden="true"><I name="arrow-right-line" /></span>
                </a>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => {
                setMobile(false);
                openBooking();
              }}
              className="mobile-drawer-cta"
            >
              Plan a trip <I name="arrow-right-up-line" />
            </button>
            <div className="mobile-drawer-contacts">
              <a href={socials.whatsapp} target="_blank" rel="noopener noreferrer">
                <I name="whatsapp-line" /> WhatsApp
              </a>
              <a href="mailto:kyrgyzest.tour@gmail.com">
                <I name="mail-line" /> kyrgyzest.tour@gmail.com
              </a>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
const heroMuteKey = "kyrgyzest.hero.muted";
function readHeroMute() {
  try {
    return sessionStorage.getItem(heroMuteKey) === "true";
  } catch {
    return false;
  }
}

function VideoHero() {
  const [muted, setMuted] = useState(readHeroMute),
    [playing, setPlaying] = useState(false),
    [unavailable, setUnavailable] = useState(false),
    [fullscreen, setFullscreen] = useState(false),
    [fullscreenError, setFullscreenError] = useState("");
  const playerRef = useRef(null),
    soundRequestedRef = useRef(false);
  useEffect(() => {
    const video = playerRef.current;
    if (!video) return;

    video.play().catch(() => {
      if (soundRequestedRef.current) return;
      video.muted = true;
      setMuted(true);
      video.play().catch(() => setUnavailable(true));
    });
  }, []);
  useEffect(() => {
    const video = playerRef.current;
    if (!video || unavailable) return;

    const hero = video.closest(".hero-minimal");
    const mobile = window.matchMedia("(max-width: 760px)");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 8;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!hero || !context) return;

    const updateColors = () => {
      if (!mobile.matches || video.readyState < 2) return;

      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      for (const [edge, row] of [["top", 0], ["bottom", 6]]) {
        const pixels = context.getImageData(0, row, canvas.width, 2).data;
        const channels = [0, 0, 0];
        for (let offset = 0; offset < pixels.length; offset += 4) {
          channels[0] += pixels[offset];
          channels[1] += pixels[offset + 1];
          channels[2] += pixels[offset + 2];
        }
        const color = channels.map((sum) => Math.round(sum / (pixels.length / 4)));
        hero.style.setProperty(`--hero-frame-${edge}`, `rgb(${color.join(" ")})`);
      }
    };
    let frameId;
    const stopSampling = () => {
      if (frameId === undefined) return;
      video.cancelVideoFrameCallback(frameId);
      frameId = undefined;
    };
    const sampleFrame = () => {
      frameId = undefined;
      updateColors();
      if (mobile.matches) {
        frameId = video.requestVideoFrameCallback(sampleFrame);
      }
    };
    const syncSampling = () => {
      stopSampling();
      updateColors();
      if (mobile.matches && video.requestVideoFrameCallback) {
        frameId = video.requestVideoFrameCallback(sampleFrame);
      }
    };
    video.addEventListener("loadeddata", updateColors);
    if (!video.requestVideoFrameCallback) {
      video.addEventListener("timeupdate", updateColors);
    }
    mobile.addEventListener("change", syncSampling);
    syncSampling();
    return () => {
      stopSampling();
      video.removeEventListener("loadeddata", updateColors);
      video.removeEventListener("timeupdate", updateColors);
      mobile.removeEventListener("change", syncSampling);
      hero.style.removeProperty("--hero-frame-top");
      hero.style.removeProperty("--hero-frame-bottom");
    };
  }, [unavailable]);
  useEffect(() => {
    const video = playerRef.current;
    if (!video) return;
    const updateFullscreen = () => {
      setFullscreen(document.fullscreenElement === video);
      setFullscreenError("");
    };
    const onWebkitBeginFullscreen = () => setFullscreen(true);
    const onWebkitEndFullscreen = () => setFullscreen(false);
    document.addEventListener("fullscreenchange", updateFullscreen);
    video.addEventListener("webkitbeginfullscreen", onWebkitBeginFullscreen);
    video.addEventListener("webkitendfullscreen", onWebkitEndFullscreen);
    return () => {
      document.removeEventListener("fullscreenchange", updateFullscreen);
      video.removeEventListener("webkitbeginfullscreen", onWebkitBeginFullscreen);
      video.removeEventListener("webkitendfullscreen", onWebkitEndFullscreen);
    };
  }, []);
  const rememberSound = (isMuted) => {
    soundRequestedRef.current = !isMuted;
    setMuted(isMuted);
    try {
      sessionStorage.setItem(heroMuteKey, String(isMuted));
    } catch {
      // Playback still works when browser storage is disabled.
    }
  };
  const toggleSound = () => {
    const video = playerRef.current;
    if (!video) return;
    video.muted = !muted;
    if (!video.muted && video.volume === 0) video.volume = 1;
    rememberSound(video.muted);
    if (!video.muted && video.paused) {
      video.play().catch(() => {
        video.muted = true;
        setMuted(true);
      });
    }
  };
  const togglePlay = () => {
    const video = playerRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => setUnavailable(true));
    } else {
      video.pause();
    }
  };
  const toggleFullscreen = async () => {
    const video = playerRef.current;
    if (!video) return;
    setFullscreenError("");
    try {
      if (document.fullscreenElement === video) {
        await document.exitFullscreen();
        return;
      }
      let fullscreenRequest;
      if (typeof video.requestFullscreen === "function") {
        fullscreenRequest = video.requestFullscreen();
      } else if (typeof video.webkitEnterFullscreen === "function") {
        video.webkitEnterFullscreen();
      } else {
        setFullscreenError("Full screen is not supported by this browser.");
        return;
      }
      const playbackRequest = video.play();
      await Promise.all([fullscreenRequest, playbackRequest]);
    } catch (error) {
      console.error("Could not open the hero video in full screen.", error);
      setFullscreenError("Could not open the video in full screen. Please try again.");
    }
  };
  return (
    <section id="home" className="hero hero-minimal">
      {unavailable && (
        <ImageWithFallback
          src={photos.hero}
          className="hero-fallback-image"
          alt="Kyrgyzest mountain landscape"
          loading="eager"
        />
      )}
      <div
        className={`hero-video ${!unavailable ? "hero-video-visible" : ""}`}
      >
        <video
          ref={playerRef}
          className="hero-player"
          src={asset("kyrgyzstan-hero.mp4")}
          autoPlay
          muted={muted}
          loop
          playsInline
          controls={fullscreen}
          onVolumeChange={({ currentTarget }) => {
            if (fullscreen) rememberSound(currentTarget.muted || currentTarget.volume === 0);
          }}
          preload="auto"
          aria-label="Kyrgyzest travel film"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setUnavailable(true)}
        />
      </div>
      <div className="hero-shade" />
      <div className="hero-inner max-container">
        <div className="hero-main-grid hero-minimal-grid">
          <div className="hero-content hero-minimal-content">
            <h1>Travel beyond the ordinary.</h1>
            <div className="hero-buttons hero-minimal-buttons">
              <Button href="#tours" icon="arrow-right-up-line">
                Explore journeys
              </Button>
            </div>
          </div>
        </div>
        <div className="hero-bottom">
          <div className="hero-location">
            <I name="map-pin-2-line" />
            <span>KYRGYZSTAN · CENTRAL ASIA</span>
          </div>
          <div className="hero-video-controls">
            <button
              className="hero-sound-toggle"
              aria-label={muted ? "Turn video sound on" : "Mute video"}
              aria-pressed={!muted}
              title={muted ? "Enable video sound" : "Mute video"}
              onClick={toggleSound}
            >
              <I name={muted ? "volume-mute-line" : "volume-up-line"} />
              {muted}
            </button>
            <button
              aria-label={playing ? "Pause video" : "Play video"}
              onClick={togglePlay}
              disabled={unavailable}
            >
              <I name={playing ? "pause-line" : "play-line"} />
            </button>
            <button
              aria-label="Open video in full screen"
              aria-pressed={fullscreen}
              title="Open video in full screen"
              onClick={toggleFullscreen}
            >
              <I name="fullscreen-line" />
            </button>
            {fullscreenError && (
              <span className="hero-fullscreen-error" role="status">
                {fullscreenError}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
function IntroBridge({ openBooking }) {
  return (
    <section
      id="intro"
      className="intro-bridge"
      aria-label="The Kyrgyzest philosophy"
    >
      <div className="max-container intro-bridge-inner">
        <div className="intro-bridge-copy" data-aos="fade-up">
          <span className="intro-eyebrow">
            A MORE PERSONAL WAY TO DISCOVER KYRGYZSTAN{" "}
            <span className="intro-rule" />
          </span>
          <p>
            Discover Kyrgyzstan through the landscapes, traditions and people
            that define it — guided by those who call it home.
          </p>
          <div className="intro-features">
            <span>
              <I name="compass-3-line" /> Local insight
            </span>
            <span>
              <I name="heart-3-line" /> Considered planning
            </span>
            <span>
              <I name="leaf-line" /> Kyrgyz hospitality
            </span>
          </div>
        </div>
        <div
          className="intro-image-side"
          data-aos="fade-up"
          data-aos-delay="100"
        >
          <div className="intro-photo">
            <ImageWithFallback
              src={asset("kyrgyzest-yurt-camp-dusk.png")}
              alt="Yurt camp beneath the evening sky in Kyrgyzstan"
            />
          </div>
          <div className="intro-photo-meta">
            <span>
              <I name="map-pin-2-line" /> YURT CAMP · KYRGYZSTAN
            </span>
            <button onClick={openBooking}>
              Let's plan your journey <I name="arrow-right-up-line" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
function Tours({ openBooking }) {
  const prev = useRef(null),
    next = useRef(null);
  const [swiper, setSwiper] = useState(null);
  useEffect(() => {
    if (!swiper || !prev.current || !next.current) return;
    swiper.params.navigation.prevEl = prev.current;
    swiper.params.navigation.nextEl = next.current;
    swiper.navigation.init();
    swiper.navigation.update();
  }, [swiper]);
  return (
    <section id="tours" className="section section-tours">
      <div className="max-container">
        <SectionHeading
          eyebrow="OUR JOURNEYS"
          title="Find your journey."
          action={
            <div className="tour-carousel-controls">
              <div className="carousel-arrows">
                <button ref={prev} aria-label="Previous tour">
                  <I name="arrow-left-line" />
                </button>
                <button ref={next} aria-label="Next tour">
                  <I name="arrow-right-line" />
                </button>
              </div>
            </div>
          }
        />
        <Swiper
          className="tours-swiper"
          data-aos="fade-up"
          modules={[Navigation]}
          slidesPerView={1.08}
          spaceBetween={18}
          speed={650}
          grabCursor
          onSwiper={setSwiper}
          breakpoints={{
            560: { slidesPerView: 1.7, spaceBetween: 20 },
            840: { slidesPerView: 2.2, spaceBetween: 24 },
            1140: { slidesPerView: 3.5, spaceBetween: 26 },
          }}
        >
          {tours.map((tour) => (
            <SwiperSlide key={tour.id}>
              <a
                href={tour.href}
                target={tour.id === autumnTourId ? undefined : "_blank"}
                rel={tour.id === autumnTourId ? undefined : "noopener noreferrer"}
                className="tour-card"
              >
                <div className="tour-image-wrap">
                  <ImageWithFallback
                    src={tour.img}
                    className="tour-image"
                    alt={tour.title}
                  />
                  {rate(tour.id)}
                </div>
                <div className="tour-info">
                  <div className="tour-meta">
                    <span>{tour.days}</span>
                    <span>{tour.season}</span>
                  </div>
                  <h3>{tour.title}</h3>
                  <I className="tour-info-arrow" name="arrow-right-up-line" />
                </div>
              </a>
            </SwiperSlide>
          ))}
        </Swiper>
        <div className="tours-footer" data-aos="fade-up">
          <a
            className="text-link"
            target="_blank"
            rel="noopener noreferrer"
            href="https://kyrgyzest.com/tours/"
          >
            Explore all tours <I name="arrow-right-line" />
          </a>
        </div>
        <div className="tours-custom" data-aos="fade-up">
          <ImageWithFallback
            className="tours-custom-photo"
            src={asset("kyrgyzest-yurt-camp-dusk.png")}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <div className="tours-custom-copy">
            <h3>Prefer a private tour?</h3>
            <p>Tell us when you’re coming and how you like to travel.</p>
            <Button onClick={openBooking}>Plan a private trip</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
function Why() {
  return (
    <section className="section why-section" id="about">
      <div className="max-container why-grid">
        <div className="why-image-column" data-aos="fade-right">
          <ImageWithFallback
            src={photos.people}
            alt="Kyrgyzest travellers together on a trip"
            className="why-image"
          />
        </div>
        <div className="why-content" data-aos="fade-up">
          <h2 className="section-title why-title">
            Where It All
            <br />
            <em>Began</em>
          </h2>
          <div className="why-copy-group">
            <p className="why-copy why-intro">
              <strong>Kyrgyzest</strong> was born from a simple idea — to share
              the Kyrgyzstan we grew up with: warm-hearted people, untouched
              nature, ancient traditions, and moments that stay with you long
              after the journey ends.
            </p>
            <p className="why-copy">
              Founded in London and deeply rooted in Kyrgyz heritage, Kyrgyzest
              combines international-level organisation with genuine local
              hospitality. We work exclusively with trusted guides, experienced
              drivers, and local families who carry the true spirit of Kyrgyz
              culture in everything they do.
            </p>
          </div>
          <p className="why-copy why-signoff">
            For us, travel is deeply personal.{" "}
            <strong>
              Every guest arrives as a traveller — and leaves as part of our
              family.
            </strong>
          </p>
        </div>
      </div>
    </section>
  );
}
function Destinations() {
  return (
    <section className="section destinations-section" id="destinations">
      <div className="dest-ornament" aria-hidden="true" />
      <div className="max-container">
        <SectionHeading
          eyebrow="A COUNTRY OF CONTRASTS"
          title={
            <>
              The mountains
              <br />
              are only <em>the beginning.</em>
            </>
          }
          desc="High pastures, forested valleys, a vast alpine lake and the red cliffs of Jeti-Oguz — each place reveals a different side of Kyrgyzstan."
        />
        <div className="dest-grid">
          {destinations.map((d, i) => (
            <a
              data-aos="fade-up"
              data-aos-delay={Math.min((i % 3) * 50, 100)}
              key={d.name}
              href={d.href}
              target={d.href === autumnTourUrl ? undefined : "_blank"}
              rel="noopener noreferrer"
              className={`dest-card dest-card-${i}`}
            >
              <ImageWithFallback
                src={d.img}
                className="dest-photo"
                alt={`${d.name}, Kyrgyzstan`}
              />
              <div className="dest-overlay" />
              <span className="dest-region">{d.region}</span>
              <div className="dest-caption">
                <h3>{d.name}</h3>
                <span>
                  <I name="arrow-right-up-line" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
function MapSection() {
  const [tour, setTour] = useState("grand"),
    [mapReady, setMapReady] = useState(false),
    mapRef = useRef(null),
    mounted = useRef(false),
    mapInstance = useRef(null),
    layerRef = useRef(null);
  const routeTours = tours.filter((x) => x.id !== "private");
  const chosen = routeTours.find((x) => x.id === tour);
  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;
    let alive = true;
    import("leaflet")
      .then(({ default: L }) => {
        if (!alive || !mapRef.current || mapInstance.current) return;
        const map = L.map(mapRef.current, {
          zoomControl: false,
          scrollWheelZoom: false,
          attributionControl: true,
        }).setView([41.6, 75.95], 7);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            "&copy; OpenStreetMap contributors · Boundary: Basemap / World Data Bank II (visualization)",
          maxZoom: 15,
        }).addTo(map);
        // Use the bundled 533-point country outline. No external boundary request or 35-point fallback.
        map.createPane("kg-focus-pane");
        map.getPane("kg-focus-pane").style.zIndex = "390";
        map.getPane("kg-focus-pane").style.pointerEvents = "none";
        map.createPane("kg-border-pane");
        map.getPane("kg-border-pane").style.zIndex = "405";
        map.getPane("kg-border-pane").style.pointerEvents = "none";
        let countryLayers = null;
        const createCountryFocus = (feature) => {
          if (!alive) return;
          if (countryLayers)
            countryLayers.forEach((layer) => map.removeLayer(layer));
          const geo =
            feature.type === "FeatureCollection"
              ? feature.features[0]
              : feature;
          if (
            !geo?.geometry ||
            !["Polygon", "MultiPolygon"].includes(geo.geometry.type)
          )
            return;
          const polygonGroups =
            geo.geometry.type === "Polygon"
              ? [geo.geometry.coordinates]
              : geo.geometry.coordinates;
          const countryExteriorRings = polygonGroups.map((group) =>
            group[0].map(([lon, lat]) => [lat, lon]),
          );
          // A real cutout: shade the rectangle OUTSIDE the country, no fake freehand borders.
          const worldRing = [
            [35, 66],
            [35, 85],
            [48, 85],
            [48, 66],
          ];
          const mask = L.polygon([worldRing, ...countryExteriorRings], {
            pane: "kg-focus-pane",
            stroke: false,
            fill: true,
            fillColor: "#101d19",
            fillOpacity: 0.59,
            fillRule: "evenodd",
            interactive: false,
            smoothFactor: 0,
            className: "kg-country-mask",
          }).addTo(map);
          const halo = L.geoJSON(geo, {
            pane: "kg-border-pane",
            interactive: false,
            style: {
              color: "#ffffff",
              weight: 5,
              opacity: 0.78,
              fill: false,
              smoothFactor: 0,
              lineCap: "round",
              lineJoin: "round",
              className: "kg-country-halo",
            },
          }).addTo(map);
          const border = L.geoJSON(geo, {
            pane: "kg-border-pane",
            interactive: false,
            style: {
              color: "#de783e",
              weight: 2.5,
              opacity: 1,
              fill: false,
              smoothFactor: 0,
              lineCap: "round",
              lineJoin: "round",
              className: "kg-country-border",
            },
          }).addTo(map);
          countryLayers = [mask, halo, border];
        };
        createCountryFocus(kyrgyzstanOutline);
        L.control.zoom({ position: "bottomright" }).addTo(map);
        mapInstance.current = map;
        layerRef.current = L.layerGroup().addTo(map);
        mounted.current = true;
        setMapReady(true);
        setTimeout(() => map.invalidateSize(), 400);
      })
      .catch(() => {});
    return () => {
      alive = false;
      try {
        mapInstance.current?.remove();
      } catch {}
      mapInstance.current = null;
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (!mapInstance.current || !layerRef.current) return;
    let active = true;
    import("leaflet").then(({ default: L }) => {
      if (!active || !layerRef.current) return;
      layerRef.current.clearLayers();
      const points = mapPoints.filter((p) => p.tours.includes(tour));
      points.forEach((p) => {
        const icon = L.divIcon({
          className: "custom-marker",
          html: '<span class="map-pin-marker"></span>',
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });
        L.marker([p.lat, p.lng], { icon })
          .bindPopup(
            `<div class="map-popup"><b>${p.name}</b><small>${chosen?.title || ""}</small></div>`,
          )
          .addTo(layerRef.current);
      });
      if (points.length > 1) {
        const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
        mapInstance.current.fitBounds(bounds, {
          padding: [38, 38],
          maxZoom: 8,
          animate: true,
          duration: 0.7,
        });
      }
    });
    return () => {
      active = false;
    };
  }, [tour, chosen, mapReady]);
  return (
    <section className="section map-section" id="map">
      <div className="max-container">
        <SectionHeading
          eyebrow="THE ROUTE, AT A GLANCE"
          title={
            <>
              See the country
              <br />
              <em>take shape.</em>
            </>
          }
          desc="Follow the places featured in our published itineraries. Select a journey to see its destinations."
        />
        <div className="map-shell" data-aos="fade-up">
          <div className="map-sidebar">
            <span className="small-label">EXPLORE THE ITINERARIES</span>
            <h3>
              Choose a
              <br />
              journey.
            </h3>
            <p>See how each journey moves across the country.</p>
            <div
              className="map-tour-options"
              role="group"
              aria-label="Select a tour route"
            >
              {routeTours.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTour(t.id)}
                  aria-pressed={tour === t.id}
                  className={`map-option ${tour === t.id ? "active" : ""}`}
                >
                  <span>{t.title}</span>
                  <I name="arrow-right-up-line" />
                </button>
              ))}
            </div>
            <span className="map-note">
              <I name="information-line" /> Nearby countries are dimmed to
              highlight Kyrgyzstan. Pins show approximate centres, not driving
              routes.
            </span>
          </div>
          <div className="map-canvas-wrap">
            <div
              ref={mapRef}
              className="map-canvas"
              aria-label="Interactive map of Kyrgyzest tour locations"
            />
            <div className="map-floating-label">
              <I name="map-pin-range-line" />
              <div>
                <strong>
                  {mapPoints.filter((p) => p.tours.includes(tour)).length}{" "}
                  destinations
                </strong>
                <span>{chosen?.title}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
function Gallery({ openPhoto, photoOpen }) {
  const track = useRef(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);

  const startDrag = (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    suppressClick.current = false;
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      scrollLeft: event.currentTarget.scrollLeft,
    };
  };

  const moveDrag = (event) => {
    const gesture = drag.current;
    const shell = event.currentTarget;
    if (gesture?.pointerId !== event.pointerId) return;
    const distance = event.clientX - gesture.startX;
    if (!suppressClick.current) {
      if (Math.abs(distance) < 6) return;
      suppressClick.current = true;
      shell.setPointerCapture(event.pointerId);
      shell.dataset.dragging = "true";
      gesture.animation = track.current.getAnimations().find(
        (animation) => animation.animationName === "kyrgyz-gallery-flow",
      );
      gesture.startTime = gesture.animation?.currentTime ?? 0;
      gesture.duration = gesture.animation?.effect.getTiming().duration;
      gesture.loopWidth = track.current.firstElementChild.getBoundingClientRect().width;
    }
    if (gesture.animation && gesture.duration > 0 && gesture.loopWidth > 0) {
      const time = gesture.startTime - (distance / gesture.loopWidth) * gesture.duration;
      gesture.animation.currentTime =
        ((time % gesture.duration) + gesture.duration) % gesture.duration;
    } else {
      shell.scrollLeft = gesture.scrollLeft - distance;
    }
  };

  const endDrag = (event) => {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
  };
  const renderSet = (duplicate = false) => (
    <div
      className="gallery-marquee-set"
      aria-hidden={duplicate ? "true" : undefined}
      key={duplicate ? "clone" : "original"}
    >
      {gallery.map((item, i) => (
        <button
          type="button"
          key={`${duplicate ? "duplicate-" : "primary-"}${item.src}`}
          tabIndex={duplicate ? -1 : 0}
          onClick={() => openPhoto(i)}
          className={`gallery-marquee-card gallery-card-${i % 4}`}
          aria-label={`Open photo: ${item.label}`}
        >
          <ImageWithFallback src={item.thumbnail} alt="" />
        </button>
      ))}
    </div>
  );
  return (
    <section className="section gallery-section" id="gallery">
      <div className="max-container">
        <SectionHeading
          eyebrow="THE COUNTRY, UP CLOSE"
          title={
            <>
              A closer look
              <br />
              <em>at Kyrgyzstan.</em>
            </>
          }
        />
      </div>
      <div
        className="gallery-marquee-shell"
        data-aos="fade-up"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onPointerLeave={(event) => {
          if (!suppressClick.current) endDrag(event);
        }}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          if (!suppressClick.current || event.detail === 0) return;
          suppressClick.current = false;
          event.stopPropagation();
        }}
      >
        <div
          ref={track}
          className={`gallery-marquee-track ${photoOpen ? "is-paused" : ""}`}
          style={{ animationDuration: `${gallery.length * 8.5}s` }}
          aria-label="A continuous carousel of Kyrgyzest travel photography"
        >
          {renderSet(false)}
          {renderSet(true)}
        </div>
      </div>
    </section>
  );
}
// External providers retain their own public review records. No made-up Google rating or reviews.
const GOOGLE_REVIEWS_URL =
  "https://www.google.com/search?q=Kyrgyzest+Tours+Bishkek+reviews#lrd=0x605528f46be010d9:0x92952fc2c71f0b82,1,,,";
const TRIPADVISOR_REVIEWS_URL =
  "https://www.tripadvisor.co.uk/Attraction_Review-g293948-d34449965-Reviews-Kyrgyzest_Tours-Bishkek.html";
const reviewPlatforms = [
  { id: "site", label: "Guest stories", count: "09" },
  { id: "google", label: "Google Reviews" },
  { id: "tripadvisor", label: "Tripadvisor" },
];
function ReviewBrand({ platform }) {
  if (platform === "google")
    return (
      <span className="review-brand review-brand-google">
        <img src={publicFile("brands/google-g.svg")} alt="" loading="lazy" />
      </span>
    );
  if (platform === "tripadvisor")
    return (
      <span className="review-brand review-brand-trip">
        <img
          src={publicFile("brands/tripadvisor-owl.svg")}
          alt=""
          loading="lazy"
        />
      </span>
    );
  return (
    <span className="review-brand review-brand-site">
      <I name="chat-quote-line" />
    </span>
  );
}

function reviewExcerpt(text, maxLength = 180) {
  if (text.length <= maxLength) return text;
  const excerpt = text.slice(0, maxLength);
  return `${excerpt.slice(0, excerpt.lastIndexOf(" ")).trimEnd()}…`;
}

function Reviews() {
  const [active, setActive] = useState("site");
  const [instance, setInstance] = useState(null);
  const [selectedReview, setSelectedReview] = useState(null);
  const reviewDialog = useRef(null);
  useEffect(() => {
    if (selectedReview && !reviewDialog.current.open) {
      reviewDialog.current.showModal();
    }
  }, [selectedReview]);
  const handleTabs = (event, idx) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const nextIdx =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? reviewPlatforms.length - 1
          : event.key === "ArrowRight"
            ? (idx + 1) % reviewPlatforms.length
            : (idx + reviewPlatforms.length - 1) % reviewPlatforms.length;
    setActive(reviewPlatforms[nextIdx].id);
    document
      .getElementById("review-tab-" + reviewPlatforms[nextIdx].id)
      ?.focus();
  };
  return (
    <section className="section review-section" id="reviews">
      <div className="review-scene" aria-hidden="true">
        <ImageWithFallback src={asset("gallery/sections/testimonials.webp")} alt="" />
      </div>
      <div className="review-ornament-pattern" aria-hidden="true" />
      <div className="max-container">
        <div className="review-platform-heading" data-aos="fade-up">
          <div>
            <Eyebrow light>TESTIMONIALS</Eyebrow>
            <h2>
              Journeys remembered.
              <br />
              <em>Stories shared.</em>
            </h2>
            
          </div>
          
        </div>
     
        <div
          id="review-active-panel"
          role="tabpanel"
          aria-labelledby={"review-tab-" + active}
          className="review-tab-panel"
          key={active}
        >
          {active === "site" && (
            <div className="reviews-v10" data-aos="fade-up">
              <div className="reviews-v10-intro">
              
                <div className="review-nav carousel-arrows">
                  <button
                    type="button"
                    onClick={() => instance?.slidePrev()}
                    aria-label="Previous guest story"
                  >
                    <I name="arrow-left-line" />
                  </button>
                  <button
                    type="button"
                    onClick={() => instance?.slideNext()}
                    aria-label="Next guest story"
                  >
                    <I name="arrow-right-line" />
                  </button>
                </div>
              </div>
              <div className="review-carousel-viewport">
                <Swiper
                  key="kyrgyzest-stories"
                  onSwiper={setInstance}
                  className="reviews-swiper reviews-swiper-v10"
                  spaceBetween={22}
                  slidesPerView={1.08}
                  speed={650}
                  grabCursor
                  watchOverflow
                  breakpoints={{
                    640: { slidesPerView: 1.55, spaceBetween: 22 },
                    950: { slidesPerView: 2.6, spaceBetween: 24 },
                    1140: { slidesPerView: 3.5, spaceBetween: 24 },
                    1280: { slidesPerView: 4.2, spaceBetween: 22 },
                  }}
                >
                  {reviews.map((r, i) => (
                    <SwiperSlide key={r.name}>
                      <article className="review-card">
                        <div className="review-card-top">
                          <span className="review-quote">
                            <I name="double-quotes-l" />
                          </span>
                          <span className="review-counter">
                            {String(i + 1).padStart(2, "0")} / 09
                          </span>
                        </div>
                        <div className="review-person">
                          <span className="review-person-photo" aria-hidden="true">{r.name[0]}</span>
                          <span className="review-person-copy">
                            <strong>{r.name}</strong>
                            <small>{r.place}</small>
                          </span>
                        </div>
                        <span className="review-topic">
                          KYRGYZEST GUEST REVIEW
                        </span>
                        <div className="review-preview">
                          <span>{reviewExcerpt(r.text)}</span>
                        </div>
                        <button
                          type="button"
                          className="review-expand-button"
                          aria-haspopup="dialog"
                          aria-controls="review-dialog"
                          onClick={() => setSelectedReview({ ...r })}
                        >
                          Read full review <I name="arrow-right-line" />
                        </button>
                        <div className="review-source">
                     
                        </div>
                      </article>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            </div>
          )}
          {active === "google" && (
            <div className="review-external-layout">
              <div className="review-external-intro">
                <span className="review-panel-kicker">INDEPENDENT REVIEWS</span>
                <div className="review-external-heading">
                  <ReviewBrand platform="google" />
                  <h3>
                    See what travellers
                    <br />
                    <em>say on Google.</em>
                  </h3>
                </div>
                <p>
                  Read the most current reviews, ratings and traveller photos
                  directly in Google's business listing.
                </p>
                <a
                  className="review-source-cta"
                  href={GOOGLE_REVIEWS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Explore Google Reviews <I name="arrow-right-up-line" />
                </a>
              </div>
              <div className="review-google-card">
                <div className="review-google-card-head">
                  <ReviewBrand platform="google" />
                  <span>
                    GOOGLE REVIEWS <I name="external-link-line" />
                  </span>
                </div>
                <div className="review-google-big">
                  Guest feedback,
                  <br />
                  <em>straight from the source.</em>
                </div>
                <p>
                  Explore the latest guest feedback, ratings and traveller
                  photos on Google.
                </p>
                <a
                  href={GOOGLE_REVIEWS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="review-external-bottom"
                >
                  Open business reviews <I name="arrow-right-up-line" />
                </a>
              </div>
            </div>
          )}
          {active === "tripadvisor" && (
            <div className="review-external-layout review-trip-layout">
              <div className="review-external-intro">
                <span className="review-panel-kicker">
                  TRIPADVISOR COMMUNITY
                </span>
                <div className="review-external-heading">
                  <ReviewBrand platform="tripadvisor" />
                  <h3>
                    Hear from guests
                    <br />
                    <em>on Tripadvisor.</em>
                  </h3>
                </div>
                <p>
                  Read travellers' experiences on the original Tripadvisor
                  listing, with author names, publication dates and up-to-date
                  ratings.
                </p>
                <a
                  className="review-source-cta"
                  href={TRIPADVISOR_REVIEWS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Explore Tripadvisor reviews <I name="arrow-right-up-line" />
                </a>
              </div>
              <div className="review-provider-card review-provider-trip">
                <div className="review-provider-heading">
                  <ReviewBrand platform="tripadvisor" />
                  <span>TRIPADVISOR REVIEWS</span>
                </div>
                <h4>
                  Real reviews.
                  <br />
                  Directly from travellers.
                </h4>
                <p>
                  Explore the latest guest reviews and traveller photos on the
                  Kyrgyzest Tripadvisor listing.
                </p>
                <a
                  href={TRIPADVISOR_REVIEWS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open the verified listing <I name="arrow-right-up-line" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
      <dialog
        ref={reviewDialog}
        id="review-dialog"
        className="review-dialog"
        aria-labelledby="review-dialog-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="review-dialog-content">
          <header className="review-dialog-header">
            <div className="review-person">
              {selectedReview && (
                <span className="review-person-photo" aria-hidden="true">{selectedReview.name[0]}</span>
              )}
              <div className="review-person-copy">
                <span className="review-dialog-label">Kyrgyzest guest review</span>
                <h3 id="review-dialog-title">{selectedReview?.name}</h3>
                <p>{selectedReview?.place}</p>
              </div>
            </div>
            <button
              type="button"
              className="review-dialog-close"
              aria-label="Close review"
              onClick={() => reviewDialog.current.close()}
            >
              <I name="close-line" />
            </button>
          </header>
          <blockquote className="review-dialog-quote" tabIndex={0}>
            {selectedReview?.text}
          </blockquote>
        </div>
      </dialog>
    </section>
  );
}
function Story() {
  return (
    <section className="section story-section" id="story">
      <div className="max-container story-grid">
        <div className="story-editorial" data-aos="fade-up">
          <Eyebrow>THE PEOPLE BEHIND THE JOURNEY</Eyebrow>
          <h2 className="section-title">
            A personal
            <br />
            <em>way of seeing home.</em>
          </h2>
          <p className="story-copy">
            I founded Kyrgyzest to share the country I call home — not simply
            its landscapes, but the people, traditions and everyday moments
            that give them meaning.
          </p>
          <p className="story-copy second">
            My name is Jamilia. Studying and living in London broadened my
            perspective on travel; my roots in Kyrgyzstan keep every journey
            grounded in local knowledge, careful planning and the hospitality
            I would offer at home.
          </p>
          <Button
            variant="outline"
            href="https://kyrgyzest.com/about-us/"
            target="_blank"
          >
            Meet Kyrgyzest
          </Button>
        </div>
        <div
          className="story-img-wrap story-portrait"
          data-aos="fade-up"
          data-aos-delay="100"
        >
          <ImageWithFallback
            src={asset("jamilia-story.webp")}
            alt="A guest beside a yurt in the Kyrgyz mountains"
            className="story-img"
          />
          <div className="story-badge">
            ROOTED IN KYRGYZSTAN <I name="heart-line" />
          </div>
        </div>
      </div>
    </section>
  );
}
const journalPosts = [
  {
    id: "grand",

   
    title: "Kyrgyzest Grand Tour",
    desc: "Moderate walks, off-road rides and horseback riding, with stays in 4-star hotels, yurt camps and guesthouses.",
    image: photos.grand,
    href: "https://kyrgyzest.com/tours/kyrgyzest-grand-tour/",
  },
];
function Blog() {
  return (
    <section className="section journal-section" id="journal">
      <div className="max-container">
        <SectionHeading
          title={
            <>
              One journey
              <br />
              <em>to begin.</em>
            </>
          }
          desc="Starting with a real Kyrgyzest itinerary. We’ll add more stories as they’re ready."
        />
        <div className="journal-posts">
          {journalPosts.map((post, i) => (
            <article
              className="journal-post"
              data-aos="fade-up"
              data-aos-delay={Math.min(i * 50, 100)}
              key={post.id}
            >
              <a
                href={post.href}
                target="_blank"
                rel="noopener noreferrer"
                className="journal-post-photo"
                aria-label={`Explore ${post.title}`}
              >
                <ImageWithFallback src={post.image} alt={post.title} />
                <span className="journal-post-corner">
                  <I name="arrow-right-up-line" />
                </span>
              </a>
              <div className="journal-post-info">
                <div className="journal-post-meta">
                  <span>{post.category}</span>
                  <span className="journal-post-index">{post.index}</span>
                </div>
                <h3>
                  <a href={post.href} target="_blank" rel="noopener noreferrer">
                    {post.title}
                  </a>
                </h3>
                <p>{post.desc}</p>
                <a
                  href={post.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="journal-post-link"
                >
                  Read more <I name="arrow-right-line" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
function FaqAccordion({ questions, idPrefix, initialOpen = 0, className = "", fadeUp = false }) {
  const [open, setOpen] = useState(initialOpen);
  return (
    <div className={`faq-accordion ${className}`} data-aos={fadeUp ? "fade-up" : undefined}>
      {questions.map(({ q, a }, index) => {
        const expanded = open === index;
        const answerId = `${idPrefix}-answer-${index}`;
        return (
          <div key={q} className={`faq-item ${expanded ? "open" : ""}`}>
            <button
              id={`${answerId}-heading`}
              type="button"
              aria-expanded={expanded}
              aria-controls={answerId}
              onClick={() => setOpen((value) => (value === index ? -1 : index))}
            >
              <span className="faq-index">{String(index + 1).padStart(2, "0")}</span>
              <span>{q}</span>
              <I name={expanded ? "subtract-line" : "add-line"} />
            </button>
            <div id={answerId} className="faq-answer" role="region" aria-labelledby={`${answerId}-heading`} inert={!expanded}>
              <div className="faq-answer-content">
                {a.map((block, blockIndex) => {
                  if (block.type === "list") {
                    return <ul key={blockIndex}>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
                  }
                  if (block.type === "link") {
                    return <a key={blockIndex} href={block.href} target="_blank" rel="noopener noreferrer">{block.label}</a>;
                  }
                  return <p key={blockIndex}>{block.text}</p>;
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Faq() {
  return (
    <section className="section faq-section" id="faq">
      <div className="max-container faq-grid">
        <div data-aos="fade-up">
          <Eyebrow>BEFORE YOU SET OUT</Eyebrow>
          <h2 className="section-title">
            The details,
            <br />
            <em>made clear.</em>
          </h2>
          <p className="section-description">
            Practical answers for a more confident start. If you have a
            question specific to your journey, our team is here to help.
          </p>
          <a
            className="faq-contact"
            href={socials.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
          >
            <I name="whatsapp-line" /> Ask our team{" "}
            <I name="arrow-right-up-line" />
          </a>
        </div>
        <FaqAccordion questions={faqs} idPrefix="faq" fadeUp />
      </div>
    </section>
  );
}
function Cta({ openBooking }) {
  return (
    <section className="cta-section">
      <div className="cta-backdrop">
        <ImageWithFallback
          src={photos.galleryWide}
          alt="Kyrgyz mountains — high-resolution Kyrgyzest gallery photo"
        />
      </div>
      <div className="cta-noise" aria-hidden="true" />
      <div className="max-container cta-inner">
        <div className="cta-copy" data-aos="fade-up">
          <Eyebrow light>PLAN YOUR JOURNEY</Eyebrow>
          <h2>
            See more than
            <br />
            <em>the scenery.</em>
          </h2>
          <p>
            Tell us what draws you to Kyrgyzstan. Our team will help you choose
            an itinerary or shape a private journey around the details that
            matter to you.
          </p>
          <div className="cta-buttons">
            <Button icon="arrow-right-line" onClick={openBooking}>
              Plan your journey
            </Button>
            <Button
              variant="ghost"
              icon="whatsapp-line"
              href={socials.whatsapp}
              target="_blank"
            >
              Chat with our team
            </Button>
          </div>
        </div>
        <div className="cta-side-label">
          KYRGYZEST TOURS <span /> MADE WITH HEART IN KYRGYZSTAN
        </div>
      </div>
    </section>
  );
}
function Footer({ homePath = "" }) {
  return (
    <footer className="footer footer-v6">
      <div className="max-container">
        <div className="footer-hero" data-aos="fade-up">
          <div className="footer-hero-copy">
            <span className="footer-kicker">
              <I name="sun-line" /> MADE IN KYRGYZSTAN, SHARED WITH CARE
            </span>
            <h2>
              The road may end.
              <br />
              <em>The connection stays.</em>
            </h2>
            <p>
              Let us introduce you to the landscapes, traditions and people of
              our home.
            </p>
          </div>
          <a
            className="footer-plan-link"
            href={socials.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Talk with the Kyrgyzest team on WhatsApp"
          >
            <span>
              Let's start
              <br />
              planning.
            </span>
            <I name="arrow-right-up-line" />
          </a>
        </div>
        <div className="footer-main" data-aos="fade-up">
          <div className="footer-brand">
            <BrandLogo />
            <p>
              Local insight, considered journeys and a warm welcome in the
              country we call home.
            </p>
            <div className="footer-social">
              <a
                href={socials.instagram}
                className="footer-social-instagram"
                aria-label="Instagram"
                target="_blank"
                rel="noopener noreferrer"
              >
                <I name="instagram-line" />
                <span>Instagram</span>
              </a>
              <a
                href={socials.whatsapp}
                className="footer-social-whatsapp"
                aria-label="WhatsApp"
                target="_blank"
                rel="noopener noreferrer"
              >
                <I name="whatsapp-line" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
          <div className="footer-nav">
            <div>
              <h4>EXPLORE</h4>
              <a href={`${homePath}#tours`}>Our tours</a>
              <a href={`${homePath}#destinations`}>Destinations</a>
              <a href={`${homePath}#gallery`}>Gallery</a>
            </div>
            <div>
              <h4>THE COMPANY</h4>
              <a href={`${homePath}#about`}>About Kyrgyzest</a>
              <a href={`${homePath}#reviews`}>Guest stories</a>
              <a href={`${homePath}#faq`}>FAQ</a>
              <a href={`${homePath}#journal`}>Itinerary notes</a>
            </div>
            <div>
              <h4>LET'S CONNECT</h4>
              <a href="mailto:kyrgyzest.tour@gmail.com">
                kyrgyzest.tour@gmail.com
              </a>
              <a className="footer-phone" href="tel:+996551057666">
                <img src={OSHKA_LOGO} alt="" />
                <span>+996 551 057 666</span>
              </a>
              <a
                href={socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                @kyrgyzest.tours
              </a>
              <span>
                <I name="map-pin-2-line" /> Bishkek, Kyrgyzstan
              </span>
            </div>
          </div>
        </div>
        <InfoLinks />
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} KYRGYZEST TOURS · ALL RIGHTS RESERVED.
          </span>
          <div
            className="footer-payments"
            aria-label="Planned payment method brands; online payments not yet enabled"
          >
            <span className="footer-payments-note">
              ONLINE PAYMENTS · COMING SOON
            </span>
            <CardBrands />
          </div>
        </div>
      </div>
    </footer>
  );
}
function BookingModal({ open, onClose, initialTour = "", departure }) {
  const [state, setState] = useState({
    tour: initialTour,
    date: "",
    guests: "2",
    name: "",
    email: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const dialogRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  const change = (e) =>
    setState((v) => ({ ...v, [e.target.name]: e.target.value }));
  const send = (e) => {
    e.preventDefault();
    if (!state.name.trim() || !state.email.includes("@")) {
      setError("Please enter your name and a valid email address.");
      return;
    }
    setError("");
    const message = [
      `Hello Kyrgyzest! Please confirm availability, the total in KGS and cancellation terms. Please send a payment link only after we agree on the quote.`,
      `Name: ${state.name}`,
      `Email: ${state.email}`,
      `Tour: ${(departure ? initialTour : state.tour) || "Please advise"}`,
      `Travel date: ${departure?.label || state.date || "Flexible"}`,
      `Travellers: ${state.guests}`,
      `Notes: ${state.notes || "None"}`,
    ].join("\n");
    window.open(
      `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };
  return (
    <dialog
      ref={dialogRef}
      className="booking-modal"
      aria-labelledby="booking-modal-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
          event.currentTarget.close();
        }
      }}
    >
      <div className="modal-top">
        <div>
          <span className="small-label">PLAN YOUR JOURNEY</span>
          <h2 id="booking-modal-title">Where to next?</h2>
          <p>
            Tell us what you have in mind. Your message will open in WhatsApp.
          </p>
        </div>
        <button type="button" aria-label="Close dialog" onClick={() => dialogRef.current.close()}>
          <I name="close-line" />
        </button>
      </div>
      <form onSubmit={send}>
        <div className="form-grid">
          <label className="form-field full">
            Which experience?
            {departure ? (
              <input name="tour" value={initialTour} readOnly />
            ) : (
              <select name="tour" value={state.tour} onChange={change}>
                <option value="">Help me choose</option>
                {tours.map((t) => (
                  <option key={t.id}>{t.title}</option>
                ))}
              </select>
            )}
          </label>
          <label className="form-field">
            Preferred date
            {departure ? (
              <input name="date" value={departure.label} readOnly />
            ) : (
              <input name="date" value={state.date} onChange={change} type="date" />
            )}
          </label>
          <label className="form-field">
            Travellers
            <select name="guests" value={state.guests} onChange={change}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "traveller" : "travellers"}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            Your name *
            <input
              placeholder="Full name"
              name="name"
              value={state.name}
              onChange={change}
              required
            />
          </label>
          <label className="form-field">
            Email address *
            <input
              placeholder="you@example.com"
              name="email"
              type="email"
              value={state.email}
              onChange={change}
              required
            />
          </label>
          <label className="form-field full">
            Anything else?{" "}
            <textarea
              placeholder="Dates, preferences, special requests..."
              rows={3}
              value={state.notes}
              name="notes"
              onChange={change}
            />
          </label>
        </div>
        <div className="quote-review">
          <strong>{rate(tours.find(t => t.title === (departure ? initialTour : state.tour))?.id, Number(state.guests))}</strong>
          <a target="_blank" rel="noopener noreferrer" href={publicFile("?info=payment")}>Payment & booking terms &nearr;</a>
          <label><input type="checkbox" required /> I agree to share my enquiry via WhatsApp as described in the <a target="_blank" rel="noopener noreferrer" href={publicFile("?info=privacy")}>privacy policy</a>.</label>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-foot">
          <span>
            <I name="lock-line" /> No payment required. This is an enquiry.
          </span>
          <Button type="submit" icon="whatsapp-line">
            Send via WhatsApp
          </Button>
        </div>
      </form>
    </dialog>
  );
}
function LightboxPhoto({ item, fadeIn, zoomRef }) {
  const preview = getImagePreview(item.thumbnail);
  const [photo, setPhoto] = useState(() => ({
    source: preview ? previewUrl(preview) : item.thumbnail,
    aspectRatio: preview ? preview[0] / preview[1] : null,
    quality: preview ? 0 : 1,
  }));
  const [failedSource, setFailedSource] = useState(null);
  const { source, aspectRatio, quality } = photo;
  useLayoutEffect(() => {
    if (aspectRatio) zoomRef.current?.centerView(1, 0);
  }, [aspectRatio, zoomRef]);

  useEffect(() => {
    let active = true;
    const load = async (source, quality) => {
      const image = new Image();
      image.src = source;
      try {
        await image.decode();
        if (active) setPhoto((current) => quality > current.quality ? {
          source,
          aspectRatio: current.aspectRatio ?? image.naturalWidth / image.naturalHeight,
          quality,
        } : current);
      } catch {
        // Keep the best available preview if a larger image fails.
      }
    };
    if (preview) load(item.thumbnail, 1);
    load(item.src, 2);
    return () => { active = false; };
  }, [item.src, item.thumbnail, preview]);

  if (failedSource === source) {
    return <div role="img" aria-label={item.label} className="image-fallback lightbox-image">Image temporarily unavailable</div>;
  }

  return (
    <img
      src={source}
      alt={item.label}
      className={`lightbox-image${aspectRatio ? (fadeIn ? " is-entering" : "") : " is-loading"}`}
      data-preview={quality === 0 || undefined}
      style={aspectRatio ? {
        "--lightbox-photo-ratio": aspectRatio,
        aspectRatio,
        backgroundImage: quality === 0 ? `url(${source})` : undefined,
      } : undefined}
      onError={() => setFailedSource(source)}
      onLoad={({ currentTarget }) => {
        const { naturalWidth, naturalHeight } = currentTarget;
        setPhoto((current) => current.aspectRatio ? current : {
          ...current,
          aspectRatio: naturalWidth / naturalHeight,
        });
      }}
    />
  );
}

function Lightbox({ items, photoIndex, onClose, prev, next }) {
  const item = photoIndex === null ? null : items[photoIndex];
  const [fadeIn, setFadeIn] = useState(false);
  const dialogRef = useRef(null);
  const zoomRef = useRef(null);
  const swipeRef = useRef(null);
  const open = Boolean(item);
  const zoomDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180;
  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  useEffect(() => {
    if (photoIndex === null) return;
    for (const offset of [-1, 1]) {
      const neighbor = items[(photoIndex + offset + items.length) % items.length];
      const preview = new Image();
      preview.fetchPriority = "low";
      preview.src = neighbor.thumbnail;
    }
  }, [items, photoIndex]);

  const showPrevious = () => {
    if (items.length < 2) return;
    setFadeIn(true);
    prev();
  };
  const showNext = () => {
    if (items.length < 2) return;
    setFadeIn(true);
    next();
  };
  const startSwipe = ({ clientX, clientY }) => {
    const scale = zoomRef.current?.instance.state.scale ?? 1;
    swipeRef.current = scale <= 1.01 ? { clientX, clientY } : null;
    return Boolean(swipeRef.current);
  };
  const endSwipe = ({ clientX, clientY }) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    const scale = zoomRef.current?.instance.state.scale ?? 1;
    if (!start || scale > 1.01) return;

    const horizontal = clientX - start.clientX;
    const vertical = clientY - start.clientY;
    if (Math.abs(horizontal) < 48 || Math.abs(horizontal) < Math.abs(vertical) * 1.4) return;

    if (horizontal < 0) showNext();
    else showPrevious();
  };

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label="Photo gallery"
      onClose={async (event) => {
        const dialog = event.currentTarget;
        const fade = dialog.getAnimations().find((animation) => animation.transitionProperty === "opacity");
        if (fade) await fade.finished.catch(() => {});
        if (dialog.open) return;
        setFadeIn(false);
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        if (event.key === "ArrowLeft") showPrevious();
        else showNext();
      }}
    >
      <div className="lightbox-toolbar">
        <button
          type="button"
          onClick={() => zoomRef.current?.zoomIn(0.25, zoomDuration, "easeOutCubic")}
          aria-label="Zoom in"
        >
          <I name="zoom-in-line" />
        </button>
        <button type="button" onClick={() => zoomRef.current?.zoomOut(0.25, zoomDuration, "easeOutCubic")} aria-label="Zoom out">
          <I name="zoom-out-line" />
        </button>
        <button type="button" onClick={() => dialogRef.current.close()} aria-label="Close photo" autoFocus>
          <I name="close-line" />
        </button>
      </div>
      {item && (
        <TransformWrapper
          key={item.src}
          ref={zoomRef}
          minScale={1}
          maxScale={4}
          centerOnInit
          centerZoomedOut
          wheel={{ step: 0.0015 }}
          doubleClick={{ mode: "toggle", step: 0.4, animationTime: zoomDuration, animationType: "easeOutCubic" }}
        >
          <TransformComponent
            wrapperClass="lightbox-viewport"
            wrapperStyle={{ width: "100%", height: "var(--lightbox-image-height)" }}
            wrapperProps={{
              onTouchStartCapture: (event) => {
                if (event.touches.length === 1) startSwipe(event.touches[0]);
                else swipeRef.current = null;
              },
              onTouchEndCapture: (event) => {
                if (!event.touches.length) endSwipe(event.changedTouches[0]);
              },
              onTouchCancelCapture: () => { swipeRef.current = null; },
              onPointerDownCapture: (event) => {
                if (event.pointerType === "mouse" && event.button === 0 && startSwipe(event)) {
                  event.target.setPointerCapture(event.pointerId);
                }
              },
              onPointerUpCapture: (event) => {
                if (event.pointerType === "mouse") endSwipe(event);
              },
              onPointerCancelCapture: () => { swipeRef.current = null; },
              onDragStart: (event) => event.preventDefault(),
            }}
          >
            <LightboxPhoto item={item} fadeIn={fadeIn} zoomRef={zoomRef} />
          </TransformComponent>
        </TransformWrapper>
      )}
      {open && items.length > 1 && (
        <nav className="lightbox-navigation carousel-arrows" aria-label="Browse gallery photos">
          <button type="button" onClick={showPrevious} aria-label="Previous photo">
            <I name="arrow-left-line" />
          </button>
          <span aria-live="polite">{photoIndex + 1} / {items.length}</span>
          <button type="button" onClick={showNext} aria-label="Next photo">
            <I name="arrow-right-line" />
          </button>
        </nav>
      )}
    </dialog>
  );
}
function MinimalHomepage({ openBooking }) {
  const journeys = tours.slice(0, 3);

  return (
    <div className="minimal-homepage">
      <header className="minimal-header">
        <a href="#minimal-home" aria-label="Kyrgyzest Tours home">
          <BrandLogo white />
        </a>
        <nav aria-label="Main navigation">
          <a href="#minimal-journeys">Journeys</a>
          <a href="#minimal-about">About</a>
          <a href="#minimal-contact">Contact</a>
          <a className="minimal-version-link" href={window.location.pathname}>
            Original version
          </a>
        </nav>
      </header>

      <main>
        <section
          id="minimal-home"
          className="minimal-hero"
        >
          <ImageWithFallback className="minimal-hero-photo" src={asset("kyrgyzest-yurt-camp-dusk.png")} loading="eager" fetchPriority="high" />
          <div className="minimal-hero-content">
            <p className="minimal-eyebrow">Kyrgyzstan · journeys with locals</p>
            <h1>A little closer<br />to Kyrgyzstan.</h1>
            <p className="minimal-hero-copy">
              Thoughtful journeys through the mountains, made personal by the
              people who call them home.
            </p>
            <a className="minimal-primary-link" href="#minimal-journeys">
              Find your journey <I name="arrow-down-line" />
            </a>
          </div>
          <span className="minimal-hero-caption">42°52′ N&nbsp; 74°36′ E · KYRGYZSTAN</span>
        </section>

        <section id="minimal-journeys" className="minimal-journeys">
          <div className="minimal-section-intro" data-aos="fade-up">
            <p className="minimal-eyebrow">A few ways to explore</p>
            <h2>Choose your journey.</h2>
          </div>
          <div className="minimal-journey-grid" data-aos="fade-up">
            {journeys.map((tour, index) => (
              <a className="minimal-journey-card" href={tour.href} key={tour.id}>
                <div className="minimal-journey-image">
                  <ImageWithFallback
                    src={tour.img}
                    alt={tour.title}
                  />
                  <span>0{index + 1}</span>
                </div>
                <div className="minimal-journey-details">
                  <div>
                    <h3>{tour.title}</h3>
                    <p>{tour.days} · {tour.season}</p>
                  </div>
                  <I name="arrow-up-right-line" />
                </div>
              </a>
            ))}
          </div>
          <a
            className="minimal-text-link"
            href="https://kyrgyzest.com/tours/"
            target="_blank"
            rel="noopener noreferrer"
          >
            View all journeys <I name="arrow-right-line" />
          </a>
        </section>

        <section id="minimal-about" className="minimal-about">
          <div className="minimal-about-image">
            <ImageWithFallback
              src={asset("jamilia-story.webp")}
              alt="Jamilia, founder of Kyrgyzest"
            />
          </div>
          <div className="minimal-about-copy" data-aos="fade-up">
            <p className="minimal-eyebrow">A local welcome</p>
            <h2>Not just a place to visit. A place to belong.</h2>
            <p>
              Kyrgyzest is a local team sharing the landscapes, traditions and
              everyday warmth of our home. Come as a guest; leave with a
              connection.
            </p>
            <a
              className="minimal-text-link"
              href="https://www.instagram.com/kyrgyzest.tours/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Meet us on Instagram <I name="arrow-up-right-line" />
            </a>
          </div>
        </section>

        <section id="minimal-contact" className="minimal-contact" data-aos="fade-up">
          <p className="minimal-eyebrow">Your journey starts here</p>
          <h2>Let’s make it yours.</h2>
          <button type="button" className="minimal-primary-link" onClick={openBooking}>
            Plan a trip <I name="arrow-right-line" />
          </button>
        </section>
      </main>

      <footer className="minimal-footer">
        <InfoLinks />
        <a href="#minimal-home" aria-label="Back to top">
          <BrandLogo white />
        </a>
        <span>Bishkek, Kyrgyzstan</span>
        <a href={`https://wa.me/${PHONE}`} target="_blank" rel="noopener noreferrer">
          Say hello <I name="arrow-up-right-line" />
        </a>
      </footer>
    </div>
  );
}
function TourContact({ tour }) {
  return (
    <section className="single-tour-contact" aria-labelledby="tour-contact" data-aos={tour ? "fade-up" : undefined}>
      <ImageWithFallback src={asset("gallery/sections/tour-contact.webp")} alt="" />
      <div className="single-tour-contact-content">
        <h2 id="tour-contact">{tour ? "Questions about this tour?" : "Talk to our team"}</h2>
        <a
          href={tour ? `${socials.whatsapp}?text=${encodeURIComponent(`Hello Kyrgyzest! I have a question about the ${tour.title}.`)}` : socials.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="single-tour-contact-icon"><I name="whatsapp-line" /></span>
          <span className="single-tour-contact-label">
            <strong>WhatsApp</strong>
            <span>+996 551 057 666</span>
          </span>
          <I name="arrow-right-up-line" />
        </a>
        <a href={tour ? `mailto:kyrgyzest.tour@gmail.com?subject=${encodeURIComponent(tour.title)}` : "mailto:kyrgyzest.tour@gmail.com"}>
          <span className="single-tour-contact-icon"><I name="mail-line" /></span>
          <span className="single-tour-contact-label">
            <strong>Email</strong>
            <span>kyrgyzest.tour@gmail.com</span>
          </span>
          <I name="arrow-right-up-line" />
        </a>
      </div>
    </section>
  );
}

function AutumnTourPage({ tour, openBooking, onDeparture, onOpenPhotos }) {
  const [activeDay, setActiveDay] = useState(0);
  const facts = [
    ["autumn-tour/day-1-2.webp", "Duration", "7 days"],
    ["gallery/IMG_1241.webp", "Activity", "Moderate"],
    ["gallery/IMG_8458.webp", "Accommodation", "Hotels, guesthouses & yurts"],
  ];

  return (
    <main className="single-tour">
      <section className="single-tour-hero" aria-labelledby="tour-title">
        <ImageWithFallback className="single-tour-hero-image" src={asset("autumn-tour/cover.webp")} width="1136" height="796" loading="eager" fetchPriority="high" />
        <div className="max-container single-tour-intro">
          <a className="single-tour-back" href={`${publicFile("")}#tours`}>
            <I name="arrow-left-line" /> All journeys
          </a>
          <div className="single-tour-hero-copy">
            <Eyebrow light>7 DAYS IN KYRGYZSTAN</Eyebrow>
            <h1 id="tour-title">Kyrgyzest <em>Autumn Tour</em></h1>
            <p>{tour.sub}</p>
            <div className="single-tour-actions">
              <Button href="#tour-departures" icon="arrow-right-up-line">View departure dates</Button>
              <a href="#itinerary">See itinerary <I name="arrow-down-line" /></a>
            </div>
          </div>
        </div>
      </section>

      <div className="max-container">
        <dl className="single-tour-facts" data-aos="fade-up">
          {facts.map(([photo, label, detail]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{detail}<img src={asset(photo)} alt="" /></dd>
            </div>
          ))}
        </dl>

        <section className="single-tour-departures" id="tour-departures" aria-labelledby="departure-heading" data-aos="fade-up">
          <div>
            <Eyebrow>OCTOBER</Eyebrow>
            <h2 id="departure-heading" className="section-title">Choose your departure</h2>
            <p>Select a date to ask about availability.</p>
          </div>
          <div className="single-tour-date-grid">
            {autumnTourDepartures.map((departure) => (
              <button
                type="button"
                key={departure.id}
                aria-label={`Enquire about the ${departure.label} departure`}
                onClick={() => onDeparture(departure)}
              >
                <span className="single-tour-date-month"><I name="calendar-line" /> October</span>
                <span className="single-tour-date-range">{departure.first}<span>–</span>{departure.last}</span>
                <span className="single-tour-date-action">Check availability <I name="arrow-right-up-line" /></span>
              </button>
            ))}
          </div>
        </section>

        <div className="single-tour-route">
          <section id="itinerary" aria-labelledby="tour-itinerary" data-aos="fade-up">
            <Eyebrow>THE ROUTE</Eyebrow>
            <h2 id="tour-itinerary" className="section-title">Your seven days in Kyrgyzstan</h2>
            <ol className="single-tour-days">
              {autumnTourDays.map(({ title, description, transfer, stay, photos: dayPhotos, featuredIndex }, index) => {
                const expanded = activeDay === index;
                const id = `autumn-day-${index + 1}`;
                const featuredPhoto = dayPhotos[featuredIndex];
                return (
                  <li key={id} className="single-tour-day">
                    <h3>
                      <button
                        id={`${id}-heading`}
                        className="single-tour-day-toggle"
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={id}
                        onClick={() => setActiveDay(expanded ? null : index)}
                      >
                        <ImageWithFallback className="single-tour-day-thumbnail" src={featuredPhoto.thumbnail} alt="" />
                        <span className="single-tour-day-title">
                          <span className="single-tour-day-number">Day {index + 1}</span>
                          <span>{title}</span>
                        </span>
                        <I name="arrow-down-s-line" />
                      </button>
                    </h3>
                    <div
                      id={id}
                      className="single-tour-day-panel"
                      role="region"
                      aria-labelledby={`${id}-heading`}
                      inert={!expanded}
                    >
                      <div className="single-tour-day-reveal">
                        <div className="single-tour-day-copy">
                          <p>{description}</p>
                          <ul>
                            <li><I name="route-line" /> {transfer}</li>
                            {stay && <li><I name="hotel-bed-line" /> {stay}</li>}
                          </ul>
                          <div className="single-tour-day-gallery">
                            {dayPhotos.map((photo, photoIndex) => (
                              <button
                                type="button"
                                key={photo.src}
                                onClick={() => onOpenPhotos(dayPhotos, photoIndex)}
                                aria-label={`Open ${photo.label}`}
                              >
                                <ImageWithFallback src={photo.thumbnail} alt="" />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
          <aside className="single-tour-sidebar" aria-label="Booking and tour contacts">
            <section className="single-tour-booking" aria-labelledby="tour-booking" data-aos="fade-up">
              <h2 id="tour-booking">Plan your autumn trip</h2>
              <a className="tour-rate" href={publicFile("?info=payment")}>{rate(tour.id)}Payment details &rarr;</a>
              <ol className="single-tour-booking-steps">
                <li><I name="calendar-line" /><div><strong>Check availability</strong><span>Send us your preferred departure and group size.</span></div></li>
                <li><I name="bank-card-line" /><div><strong>Confirm your reservation</strong><span>We’ll confirm the rate and send deposit and payment details.</span></div></li>
              </ol>
              <Button onClick={openBooking} icon="arrow-right-up-line">Ask about this tour</Button>
            </section>
            <TourContact tour={tour} />
          </aside>
        </div>

        <section className="section single-tour-details" aria-labelledby="tour-details" data-aos="fade-up">
          <Eyebrow>BEFORE YOU GO</Eyebrow>
          <h2 id="tour-details" className="section-title">What’s included & what to bring</h2>
          <div className="single-tour-details-grid">
            {[["Included", autumnTourInclusions, "check-line"], ["Arrange separately", autumnTourExclusions, "arrow-right-line"]].map(([title, entries, icon]) => (
              <div key={title}>
                <h3>{title}</h3>
                <ul>
                  {entries.map((entry) => <li key={entry}><I name={icon} /> {entry}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <FaqAccordion questions={autumnTourQuestions} idPrefix="autumn-faq" initialOpen={-1} className="single-tour-practical" />
          <p className="single-tour-note">The route may change with weather or trail conditions.</p>
        </section>
      </div>
    </main>
  );
}

const homeTitle = document.title;

function usePageNavigation() {
  const [page, setPage] = useState(() => ({ search: location.search }));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const navigate = (scrollY) => {
      setLoading(true);
      setPage({ search: location.search, hash: location.hash, scrollY });
    };
    const follow = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest("a[href]");
      if (!link || link.target || link.hasAttribute("download")) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname !== import.meta.env.BASE_URL ||
          url.search === location.search) return;
      event.preventDefault();
      history.replaceState({ ...history.state, scrollY: window.scrollY }, "");
      history.pushState(null, "", url);
      navigate();
    };
    const restore = (event) => {
      if (location.search !== page.search) navigate(event.state?.scrollY);
    };
    document.addEventListener("click", follow);
    window.addEventListener("popstate", restore);
    return () => {
      document.removeEventListener("click", follow);
      window.removeEventListener("popstate", restore);
    };
  }, [page.search]);

  useLayoutEffect(() => {
    if (page.hash === undefined) return;
    const target = document.getElementById(page.hash.slice(1));
    const main = document.querySelector("main") || document.querySelector(".minimal-homepage");
    if (main) {
      main.tabIndex = -1;
      main.focus({ preventScroll: true });
    }
    if (page.scrollY == null && target) target.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: page.scrollY ?? 0, behavior: "instant" });

    const media = (target || main)?.querySelector("img, video");
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setLoading(false);
    };
    const timeout = setTimeout(finish, 1800);
    const minimum = setTimeout(() => {
      if (!media || media.complete || media.readyState >= 2 || media.error) finish();
      else {
        media.addEventListener("load", finish);
        media.addEventListener("loadeddata", finish);
        media.addEventListener("error", finish);
      }
    }, 320);
    return () => {
      clearTimeout(timeout);
      clearTimeout(minimum);
      media?.removeEventListener("load", finish);
      media?.removeEventListener("loadeddata", finish);
      media?.removeEventListener("error", finish);
    };
  }, [page]);
  return { search: page.search, loading };
}

function PageSkeleton() {
  return (
    <div className="page-skeleton" role="status" aria-label="Loading page">
      <div className="max-container" aria-hidden="true">
        <div className="skeleton-cover" />
        <div className="skeleton-cards"><span /><span /><span /></div>
      </div>
    </div>
  );
}

export default function App() {
  const [booking, setBooking] = useState(false),
    [departure, setDeparture] = useState(null),
    [photo, setPhoto] = useState(null),
    [photoItems, setPhotoItems] = useState(gallery),
    [showScrollTop, setShowScrollTop] = useState(false);
  const { search, loading } = usePageNavigation();
  const params = new URLSearchParams(search);
  const singleTour = params.get("tour") === autumnTourId && tours.find((tour) => tour.id === autumnTourId);
  const info = pages.has(params.get("info")) ? params.get("info") : null;
  const minimal = !info && !singleTour && params.get("v") === "2";
  useEffect(() => {
    document.title = info ? pages.get(info) + " | Kyrgyzest Tours" : singleTour ? `${singleTour.title} | Kyrgyzest Tours` : homeTitle;
  }, [singleTour, info]);
  useEffect(() => {
    AOS.init({
      duration: 750,
      offset: 12,
      once: true,
      mirror: false,
      easing: "ease-out-cubic",
      anchorPlacement: "top-bottom",
      throttleDelay: 32,
    });
  }, []);
  useEffect(() => {
    AOS.refreshHard();
    const refresh = () => AOS.refresh();
    const main = document.querySelector("main");
    const observer = new ResizeObserver(refresh);
    if (main) observer.observe(main);
    window.addEventListener("load", refresh, { once: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("load", refresh);
    };
  }, [search]);
  useEffect(() => {
    const updateScrollTopVisibility = () =>
      setShowScrollTop(window.scrollY > 420);
    updateScrollTopVisibility();
    window.addEventListener("scroll", updateScrollTopVisibility, {
      passive: true,
    });
    return () =>
      window.removeEventListener("scroll", updateScrollTopVisibility);
  }, []);
  const openBooking = useCallback(() => setBooking(true), []),
    closeBooking = useCallback(() => {
      setBooking(false);
      setDeparture(null);
    }, []),
    closePhoto = useCallback(() => setPhoto(null), []);
  const openDeparture = (option) => {
    setDeparture(option);
    openBooking();
  };
  const openTourPhotos = (items, index) => {
    setPhotoItems(items);
    setPhoto(index);
  };
  const photoPrev = useCallback(
      () => setPhoto((i) => (i === null ? null : (i + photoItems.length - 1) % photoItems.length)),
      [photoItems.length],
    ),
    photoNext = useCallback(
      () => setPhoto((i) => (i === null ? null : (i + 1) % photoItems.length)),
      [photoItems.length],
    );
  return (
    <>
      {loading && <><div className="page-progress" /><PageSkeleton /></>}
      {info ? (
        <>
          <Header openBooking={openBooking} homePath={publicFile("")} alwaysSticky />
          <BookingInfo
            page={info}
            quoteButton={<Button onClick={openBooking}>Request a quote</Button>}
          >
            <TourContact />
          </BookingInfo>
          <Footer homePath={publicFile("")} />
        </>
      ) : singleTour ? (
        <>
          <Header openBooking={openBooking} homePath={publicFile("")} alwaysSticky />
          <AutumnTourPage tour={singleTour} openBooking={openBooking} onDeparture={openDeparture} onOpenPhotos={openTourPhotos} />
          <Footer homePath={publicFile("")} />
        </>
      ) : minimal ? (
        <MinimalHomepage openBooking={openBooking} />
      ) : (
        <>
          <Header openBooking={openBooking} />
          <main>
            <VideoHero />
            <Tours openBooking={openBooking} />
            <Why />
            <Destinations />
            <Gallery openPhoto={setPhoto} photoOpen={photo !== null} />
            <Reviews />
            <Story />
            <Blog />
            <Faq />
          </main>
          <Footer />
        </>
      )}
      {showScrollTop && !minimal && (
        <button
          type="button"
          className="floating-scroll-top"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <I name="arrow-up-line" />
        </button>
      )}
      <BookingModal key={search} open={booking} onClose={closeBooking} initialTour={singleTour?.title} departure={departure} />
      <Lightbox
        items={photoItems}
        photoIndex={photo}
        onClose={closePhoto}
        prev={photoPrev}
        next={photoNext}
      />
    </>
  );
}
