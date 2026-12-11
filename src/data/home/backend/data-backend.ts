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
      "An enterprise-grade, configuration-driven data integration and orchestration system developed for Zenith Bank. Built with C# and .NET 10, it automates the reliable ingestion of paginated HR and enterprise datasets from the Xceed365 Earth API into Microsoft SQL Server staging tables, replacing the need for separate dataset-specific ingestion services with a single scalable background worker.",
    contribution:
      "I architected and developed the end-to-end backend worker using .NET BackgroundService, implementing configurable multi-dataset scheduling, bounded parallel execution, paginated REST API consumption, exponential-backoff retries, and schema-aware SQL Server persistence. I engineered fault-tolerant ingestion using SQL application locks for distributed concurrency control, transactional page-level commits, persistent session tracking, restart-safe progress checkpoints, and orphaned-session recovery. I also implemented configurable authentication, operational logging, and production-oriented Windows Service hosting, packaged the application as a self-contained Windows x64 release with automated PowerShell installation scripts, authored deployment and operations documentation, and demonstrated the system on a VPS.",
    outcome:
      "Successfully validated end-to-end ingestion of 42 EmployeeInfo API pages with 20,563 staging records, alongside successful Currency dataset ingestion. Delivered a reusable orchestration architecture designed to support expansion across approximately 27 identified API datasets without introducing separate worker services. The solution established a more maintainable and auditable integration workflow through centralized scheduling, durable ingestion checkpoints, concurrency safeguards, and failure recovery. Completed a VPS demonstration and prepared a versioned, installation-ready Windows Service package for Zenith Bank's deployment and operational handover.",
    shortOutcome:
      "Validated 20,563 employee staging records across 42 API pages, demonstrated the system on a VPS, and delivered a scalable, fault-tolerant Windows Service integration solution for Zenith Bank.",
    technologies: [
      "C#",
      ".NET 10",
      ".NET Worker Services",
      "BackgroundService",
      "Microsoft SQL Server",
      "ADO.NET",
      "REST APIs",
      "HttpClient",
      "Data Integration",
      "ETL Pipelines",
      "Distributed Locking",
      "Concurrency Control",
      "SQL Transactions",
      "Fault Tolerance",
      "Background Job Scheduling",
      "Windows Services",
      "PowerShell",
      "Systemd",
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
