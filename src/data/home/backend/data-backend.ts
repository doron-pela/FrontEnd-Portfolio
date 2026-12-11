import type { PortfolioProject } from "@/data/projects/project.types";
import { getProjectScreenshotsWithFallback } from "@/utils/home-asset-registry";

//This is the single source of truth for every backend project's metadata. The
//homepage story and the /experience/backend/$projectSlug detail route both
//consume this same array. Screenshot files themselves are auto-discovered from
//src/assets/home/projects/backend/<project-folder>/ so adding/removing local
//images updates every presentation without maintaining screenshot imports.
export const BACKEND_PROJECTS: readonly PortfolioProject[] = [
  {
    title: "Xceed365HR (HR management company)",
    description:
      "Talpro Software is a unified, AI-powered HR and payroll platform for African enterprises, spanning core HR, payroll, hiring, learning, talent and agentic workflows.",
    contribution:
      "I build C# / ASP.NET Core API endpoints and backend workflows, and contribute Python RAG/agent systems for retrieval, grounding and evaluation.",
    outcome:
      "Supports HR and payroll operations for 70,000+ employees across enterprise customers.",
    shortOutcome:
      "Supports HR and payroll operations for 70,000+ employees across enterprise customers.",
    technologies: [
      "C#",
      "ASP.NET Core",
      "REST APIs",
      "Python",
      "RAG",
      "Vector Retrieval",
    ],
    liveUrl: "https://www.xceed365hr.com/",
    repositoryUrl: null,
    detailsSlug: "xceed365hr",
    screenshots: getProjectScreenshotsWithFallback(
      "backend",
      "xceed365hr",
      "Xceed365HR",
      [],
    ),
  },

  {
    title: "Xceed365 Data Pull Orchestration (Zenith Bank)",
    description:
      "An enterprise-grade .NET 10 data orchestration system built for Zenith Bank to automate reliable, concurrent ingestion of paginated Xceed365 HR datasets into SQL Server.",
    contribution:
      "I architected and built the C# backend worker, implementing configurable scheduling, parallel API ingestion, distributed SQL locking, transactional checkpoints, retries, and failure recovery. I also packaged it as a Windows Service, automated deployment with PowerShell, and demonstrated it on a VPS.",
    outcome:
      "Validated ingestion of 20,563 employee records across 42 API pages, plus currency data, and delivered a deployment-ready solution designed to scale across 27+ datasets while reducing integration complexity and improving operational reliability.",
    shortOutcome:
      "Ingested 20,563+ records; delivered a scalable, fault-tolerant data orchestration solution for Zenith Bank.",
    technologies: [
      "C#",
      ".NET 10",
      "BackgroundService",
      "SQL Server",
      "REST APIs",
      "ADO.NET",
      "Distributed Locking",
      "SQL Transactions",
      "Windows Services",
      "PowerShell",
    ],
    liveUrl: null,
    repositoryUrl: null,
    detailsSlug: "xceed365-datapull-orchestration",
    screenshots: getProjectScreenshotsWithFallback(
      "backend",
      "xceed365-datapull-orchestration",
      "Xceed365 Data Pull Orchestration",
      [],
    ),
  },

  // {
  //   title: "Products + Case Studies",
  //   description:
  //     "Reusable product and case-study experiences driven by structured API data instead of duplicated presentation content.",
  //   contribution:
  //     "I translated backend contracts into client models, reusable cards, detail screens, media treatment and testimonial mappings while preserving the designed UI.",
  //   outcome:
  //     "One source of truth can now power multiple polished client experiences and their administration surfaces.",
  //   technologies: ["React", "API", "Rich Text", "Schema"],
  //   liveUrl: null,
  //   repositoryUrl: null,
  //   screenshots: [
  //     {
  //       src: null,
  //       alt: "Product and case studies index",
  //       aspectRatio: 16 / 10,
  //     },
  //     {
  //       src: null,
  //       alt: "Product and case study detail",
  //       aspectRatio: 4 / 5,
  //     },
  //   ],
  // },
  // {
  //   title: "Events + Community",
  //   description:
  //     "Interactive event and publishing surfaces that combine discovery, registration intent, comments, reactions, filtering and rich content.",
  //   contribution:
  //     "I integrated the frontend data flows, optimistic interaction patterns, prefetch strategy, auth-aware routing and responsive presentation.",
  //   outcome:
  //     "The public experience remains immediate even when the workflows behind it involve authentication and server state.",
  //   technologies: ["React Query", "Routing", "Optimistic UI", "Prefetch"],
  //   liveUrl: null,
  //   repositoryUrl: null,
  //   screenshots: [
  //     {
  //       src: null,
  //       alt: "Events discovery interface",
  //       aspectRatio: 16 / 10,
  //     },
  //     {
  //       src: null,
  //       alt: "Community discussion interface",
  //       aspectRatio: 3 / 4,
  //     },
  //   ],
  // },
] as const;

export const BACKEND_DATA = {
  ariaLabel: "Backend Engineering",
  titleLines: ["Back", "End"],
  intro: "Selected backend proof of work.",
  detailEyebrow: "Backend project",
  projects: BACKEND_PROJECTS,
} as const;

export type BackendProject = PortfolioProject;

export function getBackendProjectBySlug(projectSlug: string) {
  return BACKEND_PROJECTS.find(
    (project) => project.detailsSlug === projectSlug,
  );
}
