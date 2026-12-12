import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useMemo, useRef } from "react";

import type { HomeSection } from "@/@types/home-section.types";
import type {
  ManualScrollSectionProps,
  ScrollSectionRuntime,
} from "@/@types/scroll-locked-section.types";
import { ABOUT_DATA } from "@/data/home/about/data-about";
import { setScrollSectionProgressImmediately } from "@/utils/scroll-locked-section.utils";

import gradImage from "@/assets/Grad_Image.png";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const ABOUT_GSAP_HMR_REVISION = import.meta.hot
  ? (import.meta.hot.data.aboutGsapRevision =
      (import.meta.hot.data.aboutGsapRevision ?? 0) + 1)
  : 0;

// const ABOUT_TIMELINE = {
//   contentStart: 0.46,
//   contentDuration: 0.78,
//   exitDuration: 0.1,
//   exitBlur: 7,
// } as const;

const ABOUT_REVEAL_SCROLL_DISTANCE = 555;
const ABOUT_REVEALED_PROGRESS = 0.19;
const ABOUT_LOCAL_PROGRESS_TWEEN_DURATION = 0.8;
const ABOUT_LOCAL_SCROLL_DISTANCE_MULTIPLIER = 4;
const ABOUT_SCROLL_GUIDANCE_IDLE_MS = 1600;

//The outer About section owns the persistent responsive composition offset.
//The inner plane still owns only its local 3D reveal motion (42px -> 0).
//Keeping those responsibilities separate prevents the plane's reveal tween
//from immediately overwriting the responsive Y position.
const ABOUT_MOBILE_MAX_WIDTH = 650;
const ABOUT_NON_MOBILE_SECTION_Y = 0;
const ABOUT_MOBILE_SECTION_Y = 0;
// 0.19; //From 0 to 0.19 of the timeline, about is revealing... after 0.19 until 1, global scroll is locked.
//The point in the about timeline (0-1) when the about is fully visible
//More content to the about section means more timeline stretch. So we need to REDUCE this value as we add content so we lock at the same visual point.

function splitTextIntoWords(text: string) {
  return text.split(" ").map((word) => word.split(""));
}

type AboutSplineKey = "d" | "a";

function dispatchAboutSplineKey(key: AboutSplineKey) {
  window.dispatchEvent(
    new KeyboardEvent("keydown", {
      key,
      code: key === "d" ? "KeyD" : "KeyA",
      bubbles: true,
    }),
  );
}

export function AboutSection({
  startY,
  registerSection,
  programmaticScrollRef,
}: ManualScrollSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const planeRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const aboutTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const aboutProgressRef = useRef(ABOUT_REVEALED_PROGRESS);
  const aboutLockedRef = useRef(false);
  const aboutReleasingRef = useRef(false);
  const aboutLockYRef = useRef<number | null>(null);
  const aboutSnapRef = useRef(false);
  const aboutReleasedDirectionRef = useRef<"forward" | "backward" | null>(null);
  const aboutSplineDissectedRef = useRef(false);

  const setAboutSplineDissected = useCallback((isDissected: boolean) => {
    //ScrollTrigger refreshes, responsive recalculations and programmatic
    //navigation can all touch the same boundary. Only emit a new key when the
    //logical About state really changes.
    if (aboutSplineDissectedRef.current === isDissected) {
      return;
    }

    aboutSplineDissectedRef.current = isDissected;
    dispatchAboutSplineKey(isDissected ? "d" : "a");
  }, []);

  const bodyWords = useMemo(() => {
    return splitTextIntoWords(ABOUT_DATA.body);
  }, []);

  //The total scrollable distance the view port can travel
  const getAboutInternalScrollDistance = useCallback(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;

    //To prevent errors like Cannot read properties of null, for when the element's refs are null on first mount.
    if (!viewport || !content) {
      return window.innerHeight;
    }

    return Math.max(content.scrollHeight - viewport.clientHeight, 0);
  }, []);

  //About's timeline's total pxs distance (from its 0 to its 1).
  //Multiplying the physical distance makes each wheel/touch delta advance a
  //smaller fraction of the local About timeline without changing the shared
  //ScrollLockedSection controller or the visual GSAP timeline itself.
  const getAboutPxDuration = useCallback(() => {
    return Math.max(
      getAboutInternalScrollDistance() * ABOUT_LOCAL_SCROLL_DISTANCE_MULTIPLIER,
      1,
    );
  }, [getAboutInternalScrollDistance]);

  //Global Y px height when about locks
  const getAboutLockY = useCallback(() => {
    return startY + ABOUT_REVEAL_SCROLL_DISTANCE;
  }, [startY]);

  const runtimeRef = useRef<ScrollSectionRuntime<HomeSection> | null>(null);

  if (!runtimeRef.current) {
    runtimeRef.current = {
      section: "about",
      startY,
      revealedProgress: ABOUT_REVEALED_PROGRESS,
      timelineRef: aboutTimelineRef,
      progressRef: aboutProgressRef,
      lockedRef: aboutLockedRef,
      releasingRef: aboutReleasingRef,
      lockYRef: aboutLockYRef,
      snapRef: aboutSnapRef,
      releasedDirectionRef: aboutReleasedDirectionRef,
      getPxDuration: getAboutPxDuration,
      getLockY: getAboutLockY,
      localProgressTweenDuration: ABOUT_LOCAL_PROGRESS_TWEEN_DURATION,
    };
  }

  const runtime = runtimeRef.current;
  runtime.startY = startY;
  runtime.getPxDuration = getAboutPxDuration;
  runtime.getLockY = getAboutLockY;

  useEffect(() => {
    return registerSection(runtime); //Globally register current section's runtime
  }, [registerSection, runtime]);

  useEffect(() => {
    function handleProgrammaticSectionNavigation(event: KeyboardEvent) {
      const target = event.target;

      //Mirror the section controller's keyboard intent guard. A numeric key used
      //inside an editable field is text input, not portfolio navigation.
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLElement && target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "1") {
        setAboutSplineDissected(true);
        return;
      }

      if (
        aboutSplineDissectedRef.current &&
        (event.key === "0" ||
          event.key === "2" ||
          event.key === "3" ||
          event.key === "4")
      ) {
        setAboutSplineDissected(false);
      }
    }

    window.addEventListener("keydown", handleProgrammaticSectionNavigation);

    return () => {
      window.removeEventListener(
        "keydown",
        handleProgrammaticSectionNavigation,
      );

      //Unmounting About while it owns the dissected Spline state is also an
      //About exit, so always return Spline to its assembled state.
      if (aboutSplineDissectedRef.current) {
        aboutSplineDissectedRef.current = false;
        dispatchAboutSplineKey("a");
      }
    };
  }, [setAboutSplineDissected]);

  useGSAP(
    () => {
      const sectionElement = sectionRef.current;
      const planeElement = planeRef.current;
      const viewportElement = viewportRef.current;
      const contentElement = contentRef.current;

      if (
        !sectionElement ||
        !planeElement ||
        !viewportElement ||
        !contentElement
      ) {
        return;
      }

      const section = sectionElement;
      const plane = planeElement;
      const viewport = viewportElement;
      const content = contentElement;

      const headingChars = gsap.utils.toArray<HTMLElement>(
        ".about-heading-char",
        section,
      );
      const bodyChars = gsap.utils.toArray<HTMLElement>(
        ".about-body-char",
        section,
      );
      const bodyWordElements = gsap.utils.toArray<HTMLElement>(
        ".about-body-word",
        section,
      );
      const blurItems = gsap.utils.toArray<HTMLElement>(
        ".about-blur-item",
        section,
      );
      const rule = section.querySelector(".about-rule");

      function getInternalScrollDistance() {
        return Math.max(content.scrollHeight - viewport.clientHeight, 0); //The entire distance the viewport element can scroll to reach the end of its child content.
      }

      function getContentTravelDistance() {
        return getInternalScrollDistance(); // + 16% of the viewport/window's inner height just to pad it a little
      }

      const mobileAboutQuery = window.matchMedia(
        `(max-width: ${ABOUT_MOBILE_MAX_WIDTH}px)`,
      );

      //The section is the persistent composition layer. Unlike the plane, its
      //timeline never tweens x/y, so this responsive offset remains intact
      //through the whole About sequence instead of being overwritten at 0.02.
      const syncAboutSectionPosition = () => {
        gsap.set(section, {
          y: mobileAboutQuery.matches
            ? ABOUT_MOBILE_SECTION_Y
            : ABOUT_NON_MOBILE_SECTION_Y,
        });
      };

      gsap.set(section, {
        autoAlpha: 0,
        filter: "blur(0px)",
      });

      syncAboutSectionPosition();
      mobileAboutQuery.addEventListener("change", syncAboutSectionPosition);

      //The About section alone owns this tilted 3D text plane. Its Y remains
      //local reveal motion only: the plane starts 42px lower and settles at 0.
      gsap.set(plane, {
        transformPerspective: 1400,
        transformOrigin: "center left",
        rotateY: -28,
        rotateX: 4,
        rotateZ: 0,
        y: 42,
        z: -120,
        autoAlpha: 0,
      });

      gsap.set(rule, {
        scaleX: 0,
        transformOrigin: "left center",
      });

      gsap.set(bodyWordElements, {
        whiteSpace: "nowrap",
      });

      gsap.set([...headingChars, ...bodyChars], {
        autoAlpha: 0,
        yPercent: 0,
        filter: "blur(7px)",
      });

      gsap.set(content, {
        y: 0,
      });

      gsap.set(blurItems, {
        filter: "blur(0px)",
        autoAlpha: 1,
      });

      const timeline = gsap.timeline({
        paused: true,
        defaults: {
          ease: "none",
        },
      });

      aboutTimelineRef.current = timeline;

      //The arrow lives in real time, not inside the scroll-driven timeline.
      //Wait until the visual playhead settles, then reveal it after inactivity.
      //The timeout rechecks lock ownership because programmatic navigation can
      //reach revealedProgress just before the controller actually locks About.
      let guidanceIdleTimer: number | undefined;
      let lastGuidanceProgress: number | null = null;
      const guidanceAttribute = "data-about-scroll-guidance";
      const guidance = section.querySelector<HTMLElement>(
        ".about-scroll-guidance",
      );

      //The existing 3D projection can push the lower edge beyond the stage on
      //short tablets. Correct only the arrow's position, never the text plane.
      //Read geometry only when the cue appears or the viewport is resized.
      const fitScrollGuidance = () => {
        if (!guidance) return;

        guidance.style.removeProperty("--about-guidance-lift");
        const availableBottom = window.innerHeight - 16;
        const naturalBottom = guidance.getBoundingClientRect().bottom;

        if (naturalBottom <= availableBottom) return;

        //Measure the projected movement of a 16px local offset. This accounts
        //for the plane's existing perspective rather than assuming 1:1 pixels.
        guidance.style.setProperty("--about-guidance-lift", "16px");
        const projectedTravel =
          naturalBottom - guidance.getBoundingClientRect().bottom;
        const lift = Math.ceil(
          ((naturalBottom - availableBottom) * 16) /
            Math.max(projectedTravel, 1),
        );
        guidance.style.setProperty("--about-guidance-lift", `${lift}px`);
      };

      const resizeScrollGuidance = () => {
        if (section.hasAttribute(guidanceAttribute)) fitScrollGuidance();
      };
      window.addEventListener("resize", resizeScrollGuidance, {
        passive: true,
      });

      const clearScrollGuidance = () => {
        if (guidanceIdleTimer !== undefined) {
          window.clearTimeout(guidanceIdleTimer);
          guidanceIdleTimer = undefined;
        }
        section.removeAttribute(guidanceAttribute);
      };

      const hasRemainingAboutStory = () =>
        timeline.progress() >= runtime.revealedProgress - 0.0001 &&
        timeline.time() < timeline.duration() - 0.08;

      const syncScrollGuidance = () => {
        const progress = timeline.progress();

        if (!hasRemainingAboutStory() || aboutReleasingRef.current) {
          lastGuidanceProgress = null;
          clearScrollGuidance();
          return;
        }

        //Duplicate seeks/refreshes at the same progress are not scroll activity.
        if (progress === lastGuidanceProgress) return;
        lastGuidanceProgress = progress;
        clearScrollGuidance();

        guidanceIdleTimer = window.setTimeout(() => {
          guidanceIdleTimer = undefined;

          if (
            aboutLockedRef.current &&
            !aboutReleasingRef.current &&
            !programmaticScrollRef.current &&
            hasRemainingAboutStory() &&
            getInternalScrollDistance() > 0
          ) {
            fitScrollGuidance();
            section.setAttribute(guidanceAttribute, "");
          } else {
            //A later legitimate seek can rearm the cue after an aborted handoff.
            lastGuidanceProgress = null;
          }
        }, ABOUT_SCROLL_GUIDANCE_IDLE_MS);
      };

      timeline.eventCallback("onUpdate", () => {
        syncScrollGuidance();

        if (
          aboutReleasedDirectionRef.current === "forward" &&
          timeline.progress() >= 1 - 0.0001
        ) {
          setAboutSplineDissected(false);
        }
      });

      timeline
        .to(
          section,
          {
            autoAlpha: 1,
            duration: 0.08,
          },
          0, //position parameter
        )
        .to(
          plane,
          {
            autoAlpha: 1,
            rotateY: -45,
            rotateX: 1.5,
            rotateZ: -1,
            y: 0,
            z: 0,
            duration: 0.28,
          },
          0.02, //position parameter (start tween at.. in total time)
        )
        .to(
          rule,
          {
            scaleX: 1,
            duration: 0.16,
          },
          0.08, //position parameter (start tween at.. in total time)
        )
        .to(
          headingChars,
          {
            autoAlpha: 1,
            filter: "blur(0px)",
            stagger: 0.008,
            duration: 0.05, //To make heading characters appear faster, I reduced the duration
          },
          0, //position parameter (start tween at.. in total time)
        )
        .to(
          bodyChars,
          {
            autoAlpha: 1,
            filter: "blur(0px)",
            stagger: 0.004,
            duration: 0.1,
          },
          0.2, //position parameter (start tween at.. in total time)
        )
        .to(
          content,
          {
            y: () => -getContentTravelDistance(),
            duration: 1.48,
          },
          0.35, //position parameter (start tween at.. in total time)
        )
        .to(
          section,
          {
            filter: "blur(7px)",
            autoAlpha: 0,
            duration: 0.08,
          },
          ">-0.08", //start the exit during the final 0.08 of content travel so both finish together
        );

      //When paused: true on a tween/timeline, the time becomes virtual time, cause it wont play that

      //The total gsap timeline duration is always the farthest ending tween's end time. In this case, total time is 1.83s after calculating
      console.log(timeline.duration());

      //Each position parameter in gsap timeline represents virtual time in the timeline out of the total timeline's duration.
      // e.g 0.35 is 0.35 seconds out of 1.83, 0.2 is 0.2 seconds out of 1.83, etc. The progress is the percentage quotient.

      const aboutScrollTrigger = ScrollTrigger.create({
        trigger: document.documentElement, //The trigger element for the animation.
        start: startY, //The start point. Given in this format -> "value(of trigger element) value(of viewport)". When - of element, meets - of viewport, then we start.
        //Default value for start on all scroll triggers is "top bottom" meaning "top (of trigger element) hits bottom (of viewport)"
        end: getAboutLockY, //When - of element, meets - of viewport, then we end.
        //Default value for end on all scroll triggers is "bottom top"... "bottom bottom" when scrub is true.
        // markers: true,
        scrub: true,
        invalidateOnRefresh: true,

        //Manual/native entry into About from either direction dissects Spline.
        //Programmatic navigation is handled from its numeric destination key
        //above so a skipped section cannot temporarily trigger D while GSAP
        //simply passes through its scroll range.
        onEnter: () => {
          if (!programmaticScrollRef.current) {
            setAboutSplineDissected(true);
          }
        },
        onEnterBack: () => {
          if (!programmaticScrollRef.current) {
            setAboutSplineDissected(true);
          }
        },

        //Backward local release happens at ABOUT_REVEALED_PROGRESS while About
        //is still visibly inside its reveal range. Keep D active through that
        //handoff and emit A only when global scroll actually exits above startY.
        onLeaveBack: () => {
          if (!programmaticScrollRef.current) {
            setAboutSplineDissected(false);
          }
        },

        onUpdate: (self) => {
          if (
            aboutLockedRef.current ||
            aboutReleasingRef.current ||
            programmaticScrollRef.current
          ) {
            return;
          }

          const releasedDirection = aboutReleasedDirectionRef.current;

          // After releasing About moving forward, ScrollTrigger must not rewind 1 back to 0.3; return.
          if (releasedDirection === "forward") {
            setScrollSectionProgressImmediately(runtime, 1);
            return;
          }

          // After releasing about moving backward, only allow ScrollTrigger to continue moving backward from 0.3 toward 0.
          //Otherwise, return
          if (releasedDirection === "backward" && self.direction > 0) {
            return;
          }

          const progress = self.progress * ABOUT_REVEALED_PROGRESS;

          setScrollSectionProgressImmediately(runtime, progress);

          // Once the backward reveal range is completely exited,
          // reset the release guard.
          if (releasedDirection === "backward" && self.progress <= 0) {
            aboutReleasedDirectionRef.current = null;
            setScrollSectionProgressImmediately(runtime, 0);
          }
        },
      });

      const currentY = window.scrollY;
      const restoredInsideAbout =
        currentY >= startY &&
        currentY <= getAboutLockY() &&
        aboutReleasedDirectionRef.current !== "forward";

      if (restoredInsideAbout || aboutScrollTrigger.isActive) {
        setAboutSplineDissected(true);
      }

      syncScrollGuidance();

      return () => {
        clearScrollGuidance();
        window.removeEventListener("resize", resizeScrollGuidance);
        guidance?.style.removeProperty("--about-guidance-lift");
        mobileAboutQuery.removeEventListener(
          "change",
          syncAboutSectionPosition,
        );
        aboutTimelineRef.current = null;
      };
    },
    {
      scope: sectionRef,
      dependencies: [
        getAboutLockY,
        getAboutPxDuration,
        setAboutSplineDissected,
        startY,
        ABOUT_GSAP_HMR_REVISION,
      ],
      revertOnUpdate: true,
    },
  );

  return (
    <section
      ref={sectionRef}
      data-scroll-locked-section="about"
      //About is presentation-only: pointer input passes through to the Spline
      //canvas, while select-none prevents the rendered copy from being highlighted.
      className="pointer-events-none select-none absolute z-20 top-0 left-0 w-full"
    >
      <style>{`
        /*The plane and content window share the same width. This sibling is
          centered on that window, outside its clipping and scroll measurement.*/
        .about-scroll-guidance {
          --about-guidance-gap: clamp(4px, 0.75vh, 9px);
          --about-guidance-size: clamp(20px, 1.65vw, 28px);
          position: absolute;
          top: calc(103% + var(--about-guidance-gap) - var(--about-guidance-lift, 0px));
          left: 45%;
          transform: translateX(-50%);
          z-index: 30;
          width: var(--about-guidance-size);
          height: var(--about-guidance-size);
          color: rgba(23, 23, 23, 0.82);
          pointer-events: none;
          opacity: 0;
          transition: opacity 220ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .about-scroll-guidance svg {
          display: block;
          width: 100%;
          height: 100%;
          overflow: visible;
        }

        [data-about-scroll-guidance] .about-scroll-guidance {
          opacity: 1;
        }

        [data-about-scroll-guidance] .about-scroll-guidance svg {
          animation: about-scroll-guidance-drift 1.85s ease-in-out infinite;
        }

        @keyframes about-scroll-guidance-drift {
          0%, 100% { transform: translateY(0); opacity: 0.65; }
          48% { transform: translateY(5px); opacity: 1; }
          82% { transform: translateY(0); opacity: 0.65; }
        }

        @media (max-width: 650px) {
          .about-scroll-guidance {
            --about-guidance-size: 21px;
            --about-guidance-gap: 5px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .about-scroll-guidance { transition: none; }
          [data-about-scroll-guidance] .about-scroll-guidance svg {
            animation: none;
          }
        }
      `}</style>

      <div
        ref={planeRef}
        className="absolute right-[9vw] top-[32vh] w-fit text-[#171717] mix-blend-multiply [transform-style:preserve-3d] will-change-[transform,opacity]
          max-[900px]:right-0 max-[900px]:top-[15vh] max-[900px]:w-[min(70vw,34rem)] max-[900px]:mix-blend-normal
          min-[651px]:max-[900px]:w-[min(90vw,34rem)]
          min-[651px]:max-[1181px]:top-[clamp(7rem,21vh,18rem)]
          min-[1181px]:max-[1600px]:top-[40vh]
          min-[900px]:max-[1600px]:right-0
          max-[650px]:left-[44vw] max-[650px]:right-0 max-[650px]:w-auto"
      >
        <div
          ref={viewportRef}
          className="relative [--about-viewport-height:min(45vh,40rem)] h-[min(45vh,40rem)] w-[min(42vw,42rem)] max-[900px]:[--about-viewport-height:min(52vh,32rem)] max-[900px]:h-[min(52vh,32rem)] max-[900px]:w-[min(90vw,34rem)] max-[650px]:[--about-viewport-height:min(44vh,24rem)] max-[650px]:h-[min(44vh,24rem)] max-[650px]:w-full min-[651px]:max-[1181px]:[--about-viewport-height:min(70vh,54rem)] min-[651px]:max-[1181px]:h-[min(70vh,54rem)] min-[901px]:max-[1181px]:w-[min(53vw,37rem)] overflow-y-clip"
        >
          <div className="absolute w-full right-0 bottom-0 z-20 h-20 bg-linear-to-t from-[#e3e3e3]/95 via-[#e3e3e3]/48 to-transparent max-[900px]:w-[90%] max-[900px]:-right-[10%] max-[650px]:right-0 max-[650px]:w-full " />

          <div className="relative h-full">
            <div
              ref={contentRef}
              className="absolute right-10 z-10 pt-12 will-change-transform
                min-[651px]:max-[1181px]:right-[clamp(0.5rem,1.5vw,1rem)] min-[651px]:max-[1181px]:pt-[clamp(1.7rem,3.4vh,2.5rem)]
                max-[650px]:right-0 max-[650px]:mr-0 max-[650px]:w-full
                pb-[var(--about-viewport-height)]
                "
            >
              <div className="about-blur-item">
                <div className="mb-[1.15rem] flex items-center gap-4 font-mono text-[clamp(0.66rem,0.7vw,0.78rem)] uppercase tracking-[0.18em] text-[rgba(23,23,23,0.48)] max-[1400px]:justify-center max-[901px]:ml-auto max-[901px]:w-fit min-[651px]:max-[1181px]:mb-[clamp(0.8rem,1.4vh,1.15rem)] min-[651px]:max-[1181px]:text-[clamp(0.7rem,1vw,0.8rem)]">
                  <span>{ABOUT_DATA.eyebrow}</span>
                  <span className="about-rule block h-px w-[min(10vw,8rem)] bg-[rgba(23,23,23,0.28)]" />
                </div>
                <h1
                  className="m-0 text-center font-[ui-rounded,'SF_Pro_Rounded','Arial_Rounded_MT_Bold',sans-serif] text-[clamp(2rem,3.5vw,9.65rem)] font-semibold leading-[0.96] tracking-[-0.07em] text-balance min-[651px]:max-[1181px]:text-[clamp(2.05rem,min(4.1vw,5.1vh),3.3rem)] min-[651px]:max-[1181px]:leading-[1] max-[901px]:ml-auto max-[901px]:w-fit max-[651px]:mr-[clamp(0.5rem,2.5vw,0.875rem)] max-[650px]:text-[clamp(1.75rem,7vw,2rem)]"
                  aria-label={ABOUT_DATA.titleLines.join(" ")}
                >
                  {ABOUT_DATA.titleLines.map((line, lineIndex) => (
                    <span className="block whitespace-nowrap" key={line}>
                      {line.split("").map((char, charIndex) => (
                        <span
                          className="about-heading-char inline-block will-change-[transform,opacity,filter]"
                          aria-hidden="true"
                          key={`${lineIndex}-${charIndex}`}
                        >
                          {char === " " ? "\u00A0" : char}
                        </span>
                      ))}
                    </span>
                  ))}
                </h1>
              </div>

              <p
                className="about-blur-item mt-[2.45rem] mx-auto max-w-[23vw] font-[Garamond,_'Baskerville_Old_Face',_'Times_New_Roman',_serif] text-[clamp(0.94rem,1.2vw,1.5rem)]
                  font-normal leading-[1.8] tracking-[-0.025em] text-[rgba(23,23,23,0.64)] [overflow-wrap:normal] [word-break:normal]
                  min-[651px]:max-[1181px]:w-[min(100%,25rem)] min-[651px]:max-[1181px]:max-w-[clamp(18rem,42vw,25rem)] min-[651px]:max-[1181px]:mt-[clamp(1.4rem,2.6vh,2rem)] min-[651px]:max-[1181px]:text-[clamp(1.04rem,min(2vw,2.15vh),1.22rem)] min-[651px]:max-[1181px]:leading-[1.58]
                  max-[900px]:w-[min(90vw,30rem)] max-[900px]:text-[0.95rem] max-[900px]:max-w-[15rem] max-[900px]:text-right
                  max-[901px]:mr-0 max-[650px]:mr-0 max-[650px]:w-full max-[650px]:max-w-[15rem]"
                aria-label={ABOUT_DATA.body}
              >
                {bodyWords.map((word, wordIndex) => (
                  <span
                    className="about-body-word mr-[0.27em] inline-block whitespace-nowrap"
                    aria-hidden="true"
                    key={`${word.join("")}-${wordIndex}`}
                  >
                    {word.map((char, charIndex) => (
                      <span
                        // className="about-body-char inline-block will-change-[transform,opacity,filter]"
                        key={`${wordIndex}-${charIndex}`}
                      >
                        {char}
                      </span>
                    ))}
                  </span>
                ))}
              </p>

              <div className="size-[80%] mx-auto mt-[3.5rem] flex items-center max-[901px]:mr-0 min-[651px]:max-[901px]:w-[50%] min-[901px]:max-[1181px]:w-[70%]">
                <img
                  src={gradImage}
                  alt="Doron Pela"
                  className="size-full object-contain"
                />
              </div>

              {/* <div className="size-60 mt-[3.5rem] flex items-center justify-center gap-6 max-[900px]:justify-end">
                <img
                  src={reactLogo}
                  alt="React Logo"
                  className="size-full object-contain"
                />
              </div>
              <div className="size-60 mt-[3.5rem] flex items-center justify-center gap-6 max-[900px]:justify-end">
                <img
                  src={reactLogo}
                  alt="React Logo"
                  className="size-full object-contain"
                />
              </div>
              <div className="size-60 mt-[3.5rem] flex items-center justify-center gap-6 max-[900px]:justify-end">
                <img
                  src={reactLogo}
                  alt="React Logo"
                  className="size-full object-contain"
                />
              </div> */}
            </div>
          </div>
        </div>

        <div aria-hidden="true" className="about-scroll-guidance">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            focusable="false"
          >
            <path d="M12 4.5v14m-5-5 5 5 5-5" />
          </svg>
        </div>
      </div>
    </section>
  );
}
