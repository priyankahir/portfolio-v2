import { hidePlaceholders } from "@/lib/placeholders";
import type { Project } from "@/types";

/**
 * Six production products, in the order they appear on the home page.
 *
 * Rules for this file:
 * - Facts only. Every decision below is something I built or wrote about.
 * - No invented numbers: give an `impact` entry a `value` only once it has
 *   been measured.
 * - Search for "TODO" to find every placeholder that still needs real content.
 *   Placeholders show in development and are hidden on the live site. Keep a
 *   TODO note at the end of its text: everything after it is hidden too.
 */
const allProjects: Project[] = [
  {
    id: "safeops-ai",
    slug: "ai-safety-assistant-rag",
    title: "SafeOps AI Assistant",
    subtitle: "Claude API + RAG assistant inside an EHS platform",
    domain: "AI / LLM",
    year: "2025",
    status: "In Production",
    featured: true,
    summary:
      "A Claude API assistant grounded with RAG over a vector database, an AI Report Builder that turns safety documents into structured summaries, and a live handoff from the AI to a human agent.",
    problem:
      "Safety officers were digging through long policy PDFs and incident reports for answers that already existed somewhere in their own documents. A chatbot answering from general knowledge would have been worse than useless here. In compliance work, a confident wrong answer does more damage than no answer at all.",
    role: "MERN Stack Developer — AI feature integration, UI and Express endpoints",
    approach: [
      "Integrated the assistant on the Claude API with retrieval-augmented generation over a vector database, so answers come from the customer's own EHS documents instead of model recall.",
      "Built the AI Report Builder: a user uploads a report, Claude analyses it, and the UI renders a structured summary with actionable safety recommendations.",
      "Developed AI-driven form flows where follow-up questions adapt to the user's context and earlier answers.",
      "Added answer-quality feedback (thumbs and star ratings) to show where the assistant needed work.",
      "Wired the assistant into live support, so a conversation moves from the AI to an available human agent in real time.",
    ],
    constraints: [
      "Answers must be traceable to the customer's own documents. Compliance is no place for plausible guesses.",
      "Model responses take seconds, not milliseconds, so the wait had to be designed rather than hidden behind a spinner.",
      "Some questions need a person. The escalation had to happen inside the same conversation, with context intact.",
    ],
    architecture: {
      caption:
        "The chat UI sends a question to the Express API, which retrieves matching passages from the vector database and sends a grounded prompt to Claude. The answer streams back to the UI with its sources. A handoff request goes over Socket.IO to the agent console, carrying the stored transcript from MongoDB.",
      lanes: [
        {
          label: "Browser",
          nodes: [
            { id: "chat", label: "Chat UI", detail: "React · streaming", tone: "accent" },
            { id: "report", label: "Report Builder", detail: "Upload → summary" },
            { id: "agent", label: "Agent console", detail: "Live support" },
          ],
        },
        {
          label: "Server",
          nodes: [
            { id: "api", label: "Express API", detail: "Auth · prompt assembly" },
            { id: "socket", label: "Socket.IO", detail: "Handoff rooms" },
          ],
        },
        {
          label: "Models & data",
          nodes: [
            { id: "vector", label: "Vector DB", detail: "Retrieval (RAG)", tone: "ai" },
            { id: "claude", label: "Claude API", detail: "Grounded answer", tone: "ai" },
            { id: "mongo", label: "MongoDB", detail: "Transcripts · ratings" },
          ],
        },
      ],
      edges: [
        ["chat", "api", "question"],
        ["report", "api", "document"],
        ["api", "vector", "top-k"],
        ["api", "claude", "prompt"],
        ["api", "mongo"],
        ["chat", "socket", "handoff"],
        ["socket", "agent"],
      ],
    },
    decisions: [
      {
        tag: "AI",
        title: "Stream the tokens, hold back the sources",
        body: "Text renders as it arrives, so a multi-second answer feels fast. Citations resolve only once the message is complete, because a source list that keeps growing while someone reads is distracting, and a half-finished sentence can say the opposite of the finished one.",
        postSlug: "frontend-for-rag-chatbot",
      },
      {
        tag: "UI states",
        title: "Design the exit before the happy path",
        body: "Every answer has a one-click route to a person. The handoff keeps the full transcript, so the agent never asks the user to repeat themselves. The model is allowed to fail; the product isn't.",
        postSlug: "socketio-ai-human-handoff",
      },
      {
        tag: "Data",
        title: "Feedback is data, not decoration",
        body: "Thumbs and star ratings are stored against the specific answer. That turns 'the assistant feels off' into a list of questions it got wrong.",
      },
    ],
    outcome:
      "The AI layer became a working part of the product: grounded answers, structured report summaries, and a clear path to a person when the model can't close the loop.",
    metrics: [
      { label: "Grounding", value: "RAG + vector DB" },
      { label: "Reporting", value: "AI Report Builder" },
      { label: "Escalation", value: "AI → human handoff" },
    ],
    impact: [
      { label: "Questions resolved without handoff" },
      { label: "Median time to first token" },
      { label: "Answers rated helpful" },
    ],
    stack: [
      "React.js",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Express.js",
      "Claude API",
      "RAG",
      "Vector DB",
      "Socket.IO",
      "MongoDB",
      "Zustand",
      "Tailwind CSS",
    ],
  },
  {
    id: "safeops",
    slug: "safeops-ehs-platform",
    title: "SafeOps.work",
    subtitle: "Multi-tenant EHS SaaS platform",
    domain: "EHS SaaS",
    year: "2025",
    status: "In Production",
    featured: true,
    summary:
      "A multi-tenant Environmental, Health & Safety platform for training, incidents, compliance and workforce operations. I built its core modules, ticketing and Action Plan workflows, and live support over Socket.IO.",
    problem:
      "EHS compliance is mostly a records problem. Training history, incidents, corrective actions and audit trails were scattered across spreadsheets and email. The platform had to bring all of it together for many tenant organisations without becoming an unusable enterprise maze.",
    role: "MERN Stack Developer — modules, workflows and real-time support",
    approach: [
      "Built responsive modules for training, incident management, compliance tracking and workforce operations on a multi-tenant architecture.",
      "Developed ticket management and Action Plan workflows that track corrective and preventive actions (CAPA) from issue to close-out.",
      "Implemented live human support with AI-to-human handoff, agent availability status and real-time messaging over Socket.IO.",
      "Created reusable component libraries and dashboards that later modules ship against.",
    ],
    constraints: [
      "Many organisations share one deployment, so tenant isolation can't depend on every developer remembering a filter.",
      "Record-heavy screens (incidents, audits, training history) have to stay responsive as data grows.",
      "New modules keep arriving, so shared primitives had to beat one-off screens.",
    ],
    architecture: {
      caption:
        "Module screens read server data through TanStack Query and keep UI state in Zustand. Both talk to a tenant-scoped Express API backed by MongoDB, while live support runs over a Socket.IO channel.",
      lanes: [
        {
          label: "Browser",
          nodes: [
            { id: "modules", label: "Module screens", detail: "Training · incidents · compliance" },
            { id: "capa", label: "Tickets & Action Plans", detail: "CAPA workflows" },
            { id: "support", label: "Live support", detail: "Chat widget" },
          ],
        },
        {
          label: "Client state",
          nodes: [
            { id: "query", label: "TanStack Query", detail: "Server cache", tone: "accent" },
            { id: "zustand", label: "Zustand", detail: "UI state only" },
          ],
        },
        {
          label: "Server",
          nodes: [
            { id: "api", label: "Express API", detail: "JWT · tenant scope" },
            { id: "socket", label: "Socket.IO", detail: "Rooms · presence" },
          ],
        },
        {
          label: "Data",
          nodes: [{ id: "mongo", label: "MongoDB", detail: "tenantId on every doc" }],
        },
      ],
      edges: [
        ["modules", "query"],
        ["capa", "query"],
        ["modules", "zustand"],
        ["query", "api", "REST"],
        ["support", "socket", "ws"],
        ["api", "mongo"],
        ["socket", "mongo", "persist"],
      ],
    },
    decisions: [
      {
        tag: "State",
        title: "Server data never goes in the global store",
        body: "Anything that came from the API lives in TanStack Query: cached, deduplicated and refetched on its own rules. Zustand only holds what the server doesn't know about, like open panels, filters in progress and the current step. That split removed a whole class of 'stale copy' bugs.",
        postSlug: "server-state-vs-client-state-react",
      },
      {
        tag: "Access",
        title: "Unscoped queries fail loudly",
        body: "Every document carries a tenantId, and data access refuses to run without one. A forgotten filter becomes an error in development, not a data leak in production.",
        postSlug: "multi-tenant-rbac-mern-saas",
      },
      {
        tag: "Real-time",
        title: "Persist first, then broadcast",
        body: "Support messages are written to MongoDB before they're emitted to the conversation's room. A client that reconnects can always rebuild the thread from the database, so a dropped socket never means a lost message.",
        postSlug: "socketio-ai-human-handoff",
      },
      {
        tag: "UI states",
        title: "Five states per screen, not one",
        body: "Every list and form gets an empty, loading, error, overflow and 320px state before it's considered done, along with a keyboard pass. Figma files rarely include them; users hit all of them.",
        postSlug: "states-designers-dont-mock",
      },
    ],
    outcome:
      "A shared component and data layer the team keeps building on. New modules ship against existing primitives, and a support conversation moves from AI to human without leaving the platform.",
    metrics: [
      { label: "Tenancy", value: "Multi-tenant SaaS" },
      { label: "Workflows", value: "Tickets & Action Plans" },
      { label: "Real-time", value: "Socket.IO support" },
    ],
    impact: [
      { label: "Modules shipped on shared primitives" },
      { label: "Tenant organisations onboarded" },
    ],
    stack: [
      "React.js",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Socket.IO",
      "TanStack Query",
      "Zustand",
      "Tailwind CSS",
      "Shadcn UI",
    ],
  },
  {
    id: "franchiseflow",
    slug: "franchiseflow-saas-platform",
    title: "FranchiseFlow",
    subtitle: "Multi-role franchise management SaaS",
    domain: "Fintech / Franchise",
    year: "2025",
    status: "In Production",
    featured: true,
    summary:
      "A franchise management SaaS for admins, franchisors and franchisees, with role-based dashboards, Stripe and Razorpay payment workflows, and a POS integration that keeps figures tied to real sales.",
    problem:
      "Three very different users (admin, franchisor and franchisee) needed the same franchise and payment data, each with its own slice and its own permissions. Payments had to work through two gateways without the rest of the codebase caring which one was in use.",
    role: "MERN Stack Developer — full stack features, payments and RBAC",
    approach: [
      "Built multi-role interfaces for admins, franchisors and franchisees, with role-based access control deciding what each user can see and do.",
      "Implemented payment workflows on both Stripe and Razorpay through REST APIs.",
      "Connected order data through a POS integration, so dashboard figures reflect actual sales.",
      "Developed operational dashboards scoped to each role's level of the business.",
    ],
    constraints: [
      "Three roles read the same data but must never see each other's slices.",
      "Two payment gateways with different APIs, webhooks and retry behaviour.",
      "Dashboard numbers have to match what the POS actually recorded.",
    ],
    architecture: {
      caption:
        "Three role-specific dashboards call one Express API, where RBAC middleware checks permissions. Payments go through a single adapter interface with Stripe and Razorpay implementations, verified by webhook, and sales arrive from the POS integration into MongoDB.",
      lanes: [
        {
          label: "Browser",
          nodes: [
            { id: "admin", label: "Admin", detail: "Platform view" },
            { id: "franchisor", label: "Franchisor", detail: "Network view" },
            { id: "franchisee", label: "Franchisee", detail: "Outlet view" },
          ],
        },
        {
          label: "Server",
          nodes: [
            { id: "api", label: "Express API", detail: "RBAC middleware", tone: "accent" },
            { id: "pay", label: "Payment adapter", detail: "One interface" },
          ],
        },
        {
          label: "Integrations & data",
          nodes: [
            { id: "stripe", label: "Stripe", detail: "Webhooks" },
            { id: "razorpay", label: "Razorpay", detail: "Webhooks" },
            { id: "pos", label: "POS", detail: "Sales feed" },
            { id: "mongo", label: "MongoDB", detail: "Orders · payments" },
          ],
        },
      ],
      edges: [
        ["admin", "api"],
        ["franchisor", "api"],
        ["franchisee", "api"],
        ["api", "pay"],
        ["pay", "stripe"],
        ["pay", "razorpay"],
        ["pos", "api", "sales"],
        ["api", "mongo"],
      ],
    },
    decisions: [
      {
        tag: "Payments",
        title: "One interface, two adapters",
        body: "Checkout code talks to a PaymentProvider interface, and Stripe and Razorpay are interchangeable implementations behind it. The abstraction hides the mechanics but deliberately keeps the differences that matter, like currency handling and refund semantics.",
        postSlug: "stripe-razorpay-nodejs-payments",
      },
      {
        tag: "Payments",
        title: "The client is never the source of truth",
        body: "A redirect back from checkout doesn't mark anything as paid. Only a verified webhook does, read from the raw body, signature-checked and processed idempotently, because gateways retry.",
        postSlug: "stripe-razorpay-nodejs-payments",
      },
      {
        tag: "Access",
        title: "Guard by permission, not by role",
        body: "Routes check permissions such as 'orders:read', not role names. The React UI mirrors the same permission set, so buttons a user can't use are never rendered, and the API still enforces it either way.",
        postSlug: "multi-tenant-rbac-mern-saas",
      },
    ],
    outcome:
      "Payments run through Stripe and Razorpay inside the platform, and every role works from a dashboard scoped to its own permissions.",
    metrics: [
      { label: "Payments", value: "Stripe + Razorpay" },
      { label: "Access", value: "3-tier RBAC" },
      { label: "Data", value: "POS integration" },
    ],
    impact: [
      { label: "Payment success rate" },
      { label: "Franchise outlets on the platform" },
    ],
    stack: [
      "React.js",
      "TypeScript",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Stripe",
      "Razorpay",
      "Zustand",
      "Tailwind CSS",
    ],
  },
  {
    id: "mindmetric",
    slug: "mindmetric-assessment-platform",
    title: "MindMetric Insights",
    subtitle: "Psychological assessment & reporting platform",
    domain: "Assessment",
    year: "2025",
    status: "In Production",
    featured: true,
    summary:
      "A psychological assessment platform with client-specific reports. I built the template-driven report builder, with conditional form logic and API-driven rendering, so a new report format needs no code change.",
    problem:
      "Every client wanted their assessment report shaped differently, with different sections, scoring narratives and conditional branches. Hard-coding each layout would have meant a release for every new client.",
    role: "MERN Stack Developer — report builder and form engine",
    approach: [
      "Built a dynamic report-template builder, so customised assessment reports are composed without a code change.",
      "Implemented conditional form logic for variable assessment structures and personalised output.",
      "Rendered reports from API-provided template definitions, so the data decides what a report contains, not a hard-coded component tree.",
    ],
    constraints: [
      "Each client needs a different report structure.",
      "A new format must ship as configuration, not as a release.",
      "Questions branch on earlier answers, and hidden branches must not leak values into the result.",
    ],
    architecture: {
      caption:
        "The REST API serves a JSON template definition. A condition evaluator decides which fields and sections apply, and a component registry maps each field type to a React component for both the form and the report.",
      lanes: [
        {
          label: "API",
          nodes: [
            { id: "api", label: "REST API", detail: "Templates · responses" },
          ],
        },
        {
          label: "Schema",
          nodes: [
            { id: "template", label: "Template JSON", detail: "The contract", tone: "accent" },
            { id: "rules", label: "Condition evaluator", detail: "Show / hide / branch" },
          ],
        },
        {
          label: "React",
          nodes: [
            { id: "registry", label: "Field registry", detail: "type → component" },
            { id: "form", label: "Assessment form", detail: "Rendered" },
            { id: "report", label: "Report", detail: "Rendered" },
          ],
        },
      ],
      edges: [
        ["api", "template"],
        ["template", "rules"],
        ["rules", "registry"],
        ["registry", "form"],
        ["registry", "report"],
      ],
    },
    decisions: [
      {
        tag: "Rendering",
        title: "The schema is the contract",
        body: "Forms and reports are rendered from a typed JSON definition the API serves. Frontend and backend agree on the schema, not on a component tree, which is why a new client format is a data change.",
        postSlug: "json-driven-dynamic-forms-react",
      },
      {
        tag: "State",
        title: "Hidden fields drop their values",
        body: "When a condition hides a field, its value is removed from the submission too. Otherwise an answer from a branch the user backed out of ends up in their report.",
        postSlug: "json-driven-dynamic-forms-react",
      },
      {
        tag: "Rendering",
        title: "Keep the registry boring",
        body: "Each field type maps to exactly one component through a flat registry. No inheritance and no clever plugin system, so adding a field type is one file and one line.",
        postSlug: "json-driven-dynamic-forms-react",
      },
    ],
    outcome: "New report formats became a configuration task instead of an engineering ticket.",
    metrics: [
      { label: "Reports", value: "Template-driven" },
      { label: "Logic", value: "Conditional forms" },
      { label: "Rendering", value: "API-driven" },
    ],
    impact: [
      { label: "Report templates in use" },
      { label: "Time to launch a new client format" },
    ],
    stack: ["React.js", "TypeScript", "Node.js", "REST APIs", "React Hook Form", "Tailwind CSS"],
  },
  {
    id: "stockpilot",
    slug: "stockpilot-trading-platform",
    title: "StockPilot",
    subtitle: "Bulk stock ordering, pricing & inventory",
    domain: "Stock Trading",
    year: "2025",
    status: "In Production",
    featured: true,
    summary:
      "A bulk stock ordering, pricing and inventory platform. I built the ordering and pricing modules, using TanStack Query to keep fast-changing price data accurate with fewer re-renders.",
    problem:
      "High-volume stock operations with prices that change often. The UI had to stay accurate and responsive while the data moved underneath it, because a stale render shows the user the wrong price.",
    role: "MERN Stack Developer — ordering, pricing and inventory modules",
    approach: [
      "Developed modules for bulk stock purchasing, order processing, pricing and inventory management.",
      "Implemented UI logic for high-volume transactions with accurate pricing calculations and consistent data across screens.",
      "Moved API data management to TanStack Query, so frequently changing data stays reliable without unnecessary refetches or re-renders.",
    ],
    constraints: [
      "Prices change often, and a stale number on screen is a wrong number.",
      "Bulk orders mean large editable tables where every keystroke has a render cost.",
      "Several screens show the same price and must never disagree.",
    ],
    architecture: {
      caption:
        "Order and pricing screens read from a shared TanStack Query cache, keyed per query. One Axios client talks to the REST APIs for pricing, orders and inventory, which store data in MongoDB.",
      lanes: [
        {
          label: "Browser",
          nodes: [
            { id: "orders", label: "Bulk order builder", detail: "Editable table" },
            { id: "pricing", label: "Pricing screens", detail: "Live prices" },
            { id: "inventory", label: "Inventory", detail: "Stock levels" },
          ],
        },
        {
          label: "Client data",
          nodes: [
            { id: "query", label: "TanStack Query", detail: "One cache · keyed", tone: "accent" },
            { id: "axios", label: "Axios client", detail: "Single instance" },
          ],
        },
        {
          label: "Server & data",
          nodes: [
            { id: "api", label: "REST APIs", detail: "Pricing · orders · stock" },
            { id: "mongo", label: "MongoDB", detail: "Per product + warehouse" },
          ],
        },
      ],
      edges: [
        ["orders", "query"],
        ["pricing", "query"],
        ["inventory", "query"],
        ["query", "axios"],
        ["axios", "api", "REST"],
        ["api", "mongo"],
      ],
    },
    decisions: [
      {
        tag: "Caching",
        title: "One cache, one price",
        body: "Prices live in the query cache under a shared key, not in component state. Every screen that shows a price subscribes to the same entry, so they can't drift apart, and identical requests are deduplicated.",
        postSlug: "server-state-vs-client-state-react",
      },
      {
        tag: "Performance",
        title: "INP is the metric that hurts",
        body: "On a bulk order table, slow interactions show up long before slow loads. Rows subscribe only to the data they render, so editing one quantity doesn't re-render the whole table.",
        postSlug: "core-web-vitals-for-dashboards",
      },
      {
        tag: "Data",
        title: "Inventory per product and warehouse",
        body: "Stock is modelled from the access pattern: one document per product per warehouse, indexed for the queries the screens actually run, instead of an ever-growing array inside the product.",
        postSlug: "mongodb-schema-design-indexes",
      },
    ],
    outcome: "Pricing that keeps pace with the data, on screens that stay responsive at transaction volume.",
    metrics: [
      { label: "Data", value: "Fast-moving prices" },
      { label: "Scale", value: "Bulk transactions" },
      { label: "Focus", value: "Render cost" },
    ],
    impact: [
      { label: "Re-renders per price update (before → after)" },
      { label: "INP on the order table" },
    ],
    stack: ["React.js", "TypeScript", "TanStack Query", "Axios", "Node.js", "REST APIs", "MongoDB", "Tailwind CSS"],
  },
  {
    id: "skyline",
    slug: "skyline-real-estate-platform",
    title: "Skyline Residences",
    subtitle: "Luxury real estate platform",
    domain: "Real Estate",
    year: "2025",
    status: "Live",
    featured: true,
    draft: true,
    summary:
      "A responsive real estate site with media-heavy property pages. I built the dynamic layouts, optimised image loading and added transform-only Framer Motion transitions.",
    problem:
      "Real estate sites live or die on imagery, and imagery is exactly what wrecks load performance. The brief wanted a premium visual feel without a four-second LCP.",
    role: "MERN Stack Developer — TODO: confirm scope (frontend only, or API too?)",
    approach: [
      "Built a fully responsive property platform with dynamic layout sections and smooth navigation for prospective buyers.",
      "Optimised media loading so large property imagery streams in without blocking first paint.",
      "Used Framer Motion for section transitions limited to transform and opacity, keeping animation off the layout path.",
      "TODO: add the listing, search or enquiry features you built.",
    ],
    constraints: [
      "Large, high-quality property imagery on every page.",
      "TODO: add client, content or timeline constraints.",
    ],
    architecture: {
      caption:
        "Property pages are rendered with Next.js and serve optimised imagery through next/image. Data source and enquiry handling are still to be documented.",
      lanes: [
        {
          label: "Browser",
          nodes: [
            { id: "pages", label: "Property pages", detail: "Responsive layouts", tone: "accent" },
            { id: "motion", label: "Transitions", detail: "Transform-only" },
          ],
        },
        {
          label: "Next.js",
          nodes: [
            { id: "render", label: "Rendering", detail: "TODO: SSG / SSR?" },
            { id: "image", label: "next/image", detail: "Optimised media" },
          ],
        },
        {
          label: "Data",
          nodes: [{ id: "data", label: "Content source", detail: "TODO: CMS, API or static?" }],
        },
      ],
      edges: [
        ["pages", "render"],
        ["pages", "image"],
        ["render", "data"],
      ],
    },
    decisions: [
      {
        tag: "Performance",
        title: "Imagery off the critical path",
        body: "Only the first visible image is prioritised, and the rest load as they approach the viewport at the size the layout actually needs. TODO: confirm the exact technique and add before/after numbers.",
      },
      {
        tag: "Rendering",
        title: "Motion that never moves layout",
        body: "Section transitions animate transform and opacity only, so they run on the compositor and can't cause layout shift.",
      },
    ],
    outcome:
      "A visually heavy site that keeps large imagery off the critical rendering path. TODO: add the outcome in your own words.",
    metrics: [
      { label: "Media", value: "Optimised loading" },
      { label: "Layout", value: "Fully responsive" },
      { label: "Motion", value: "Transform-only" },
    ],
    impact: [{ label: "Mobile LCP" }, { label: "Lighthouse performance score" }],
    stack: ["Next.js", "React.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
  },
];

export const projects = hidePlaceholders(allProjects);

export const featuredProjects = projects.filter((project) => project.featured);

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
