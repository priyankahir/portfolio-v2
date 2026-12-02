import { hidePlaceholders } from "@/lib/placeholders";
import type { Project } from "@/types";

/**
 * Four production products, in the order they appear on the home page.
 *
 * Rules for this file:
 * - Facts only. Every decision below is something I built or wrote about.
 * - `stack` is the card's tag list, exactly as on the résumé.
 * - No invented numbers: give an `impact` entry a `value` only once it has
 *   been measured.
 * - Search for "TODO" to find every placeholder that still needs real content.
 *   Placeholders show in development and are hidden on the live site. Keep a
 *   TODO note at the end of its text: everything after it is hidden too.
 *
 * Old case-study addresses redirect to these in next.config.ts.
 */
const allProjects: Project[] = [
  {
    id: "capability-work",
    slug: "capability-work-ehs-platform",
    title: "Capability.work",
    subtitle: "EHS Training & Work Management Platform",
    domain: "Enterprise SaaS",
    highlight: "AI + Support System",
    year: "2025",
    status: "In Production",
    featured: true,
    summary:
      "A multi-tenant enterprise platform for training, incidents, compliance and workforce operations, with ticketing, Action Plans, a RAG-based AI Assistant and live AI-to-human support.",
    points: [
      "Multi-tenant enterprise platform covering training, incident management, compliance and workforce operations.",
      "Ticket management and Action Plan workflows to track support requests and corrective/preventive actions.",
      "AI Assistant (RAG, vector database), AI Report Builder, and live support with AI-to-human escalation and real-time messaging.",
    ],
    problem:
      "EHS compliance is mostly a records problem. Training history, incidents, corrective actions and audit trails were scattered across spreadsheets and email, and safety officers dug through long policy documents for answers that already existed in their own files. The platform had to bring it together for many tenant organisations, answer questions from the customer's own documents, and hand a user to a person whenever the AI couldn't help.",
    role: "Full Stack Developer — modules, ticketing, AI features and live support",
    approach: [
      "Built responsive modules for training, incident management, compliance tracking and workforce operations on a multi-tenant architecture.",
      "Developed ticket management and Action Plan workflows that track support requests and corrective and preventive actions (CAPA) from issue to close-out.",
      "Built a support ticket system and live AI-to-human handoff over Socket.IO, where unresolved queries escalate from the AI Assistant to human agents with availability tracking.",
      "Integrated the AI Assistant on the Claude API with retrieval-augmented generation over a vector database, so answers come from the customer's own documents instead of model recall.",
      "Built the AI Report Builder: a user uploads a report, Claude analyses it, and the UI renders a structured summary with safety recommendations.",
      "Created reusable components and dashboards that later modules ship against.",
    ],
    constraints: [
      "Many organisations share one deployment, so tenant isolation can't depend on every developer remembering a filter.",
      "Answers must be traceable to the customer's own documents. Compliance is no place for plausible guesses.",
      "Some questions need a person. The escalation had to happen inside the same conversation, with context intact.",
    ],
    architecture: {
      caption:
        "Module screens read server data through TanStack Query and keep UI state in Zustand, over a tenant-scoped REST API on Node.js. Assistant questions retrieve matching passages from the vector database before a grounded prompt goes to Claude. A handoff moves the conversation over Socket.IO to a human agent, and every message is stored before it is broadcast.",
      lanes: [
        {
          label: "Browser",
          nodes: [
            { id: "modules", label: "Modules & tickets", detail: "Training · incidents · CAPA" },
            { id: "assistant", label: "AI Assistant", detail: "Chat · Report Builder", tone: "accent" },
            { id: "support", label: "Live support", detail: "Agent console" },
          ],
        },
        {
          label: "Client state",
          nodes: [
            { id: "query", label: "TanStack Query", detail: "Server cache" },
            { id: "zustand", label: "Zustand", detail: "UI state only" },
          ],
        },
        {
          label: "Server",
          nodes: [
            { id: "api", label: "REST API", detail: "Node.js · tenant scope" },
            { id: "socket", label: "Socket.IO", detail: "Rooms · presence" },
          ],
        },
        {
          label: "Models & data",
          nodes: [
            { id: "vector", label: "Vector DB", detail: "Retrieval (RAG)", tone: "ai" },
            { id: "claude", label: "Claude API", detail: "Grounded answer", tone: "ai" },
            { id: "db", label: "Database", detail: "Tenant-scoped records" },
          ],
        },
      ],
      edges: [
        ["modules", "query"],
        ["modules", "zustand"],
        ["query", "api", "REST"],
        ["assistant", "api", "question"],
        ["support", "socket", "ws"],
        ["api", "vector", "top-k"],
        ["api", "claude", "prompt"],
        ["api", "db"],
        ["socket", "db", "persist"],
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
        body: "Every record carries a tenant id, and data access refuses to run without one. A forgotten filter becomes an error in development, not a data leak in production.",
        postSlug: "multi-tenant-rbac-mern-saas",
      },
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
        tag: "Real-time",
        title: "Persist first, then broadcast",
        body: "Support messages are stored before they're emitted to the conversation's room. A client that reconnects can always rebuild the thread, so a dropped socket never means a lost message.",
        postSlug: "socketio-ai-human-handoff",
      },
    ],
    outcome:
      "One platform for records, workflows and support. New modules ship against shared components, the assistant answers from the customer's own documents, and a conversation moves from AI to a human agent without leaving the platform.",
    metrics: [
      { label: "Tenancy", value: "Multi-tenant SaaS" },
      { label: "Workflows", value: "Tickets & Action Plans" },
      { label: "AI", value: "RAG assistant + handoff" },
    ],
    impact: [
      { label: "Questions resolved without handoff" },
      { label: "Tenant organisations onboarded" },
    ],
    stack: [
      "React.js",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Socket.IO",
      "REST APIs",
      "TanStack Query",
      "Zustand",
      "Claude API",
      "RAG",
    ],
  },
  {
    id: "chrgd",
    slug: "chrgd-franchise-platform",
    title: "CHRGD Technologies",
    subtitle: "Franchise Management & Commerce SaaS Platform",
    domain: "Franchise & Commerce",
    year: "2025",
    status: "In Production",
    featured: true,
    summary:
      "Built and supported Stripe and Razorpay checkout flows, plus role-based dashboards for admins, franchisors and franchisees.",
    problem:
      "Three very different users (admin, franchisor and franchisee) needed the same franchise and payment data, each with its own slice and its own permissions. Payments had to work through two gateways without the rest of the codebase caring which one was in use.",
    role: "Full Stack Developer — checkout flows, dashboards and role-based access",
    approach: [
      "Built and supported Stripe and Razorpay checkout flows through REST APIs.",
      "Built role-based dashboards for admins, franchisors and franchisees, each scoped to its own level of the business.",
    ],
    constraints: [
      "Three roles read the same data but must never see each other's slices.",
      "Two payment gateways with different APIs, webhooks and retry behaviour.",
      "A payment is only final when the gateway confirms it, not when the browser comes back.",
    ],
    architecture: {
      caption:
        "Three role-specific dashboards call one REST API, which checks permissions on every route. Payments go through a single adapter interface with Stripe and Razorpay implementations, confirmed by webhook.",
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
            { id: "api", label: "REST API", detail: "Role-based access", tone: "accent" },
            { id: "pay", label: "Payment adapter", detail: "One interface" },
          ],
        },
        {
          label: "Gateways",
          nodes: [
            { id: "stripe", label: "Stripe", detail: "Webhooks" },
            { id: "razorpay", label: "Razorpay", detail: "Webhooks" },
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
      "Checkout runs through Stripe and Razorpay inside the platform, and every role works from a dashboard scoped to its own permissions.",
    metrics: [
      { label: "Payments", value: "Stripe + Razorpay" },
      { label: "Access", value: "Role-based dashboards" },
      { label: "Users", value: "Admins · franchisors · franchisees" },
    ],
    impact: [
      { label: "Payment success rate" },
      { label: "Franchise outlets on the platform" },
    ],
    stack: ["React.js", "TypeScript", "Zustand", "Stripe", "Razorpay", "REST APIs"],
  },
  {
    id: "kubergrow",
    slug: "kubergrow-order-pricing-platform",
    title: "KuberGrow",
    subtitle: "Stock Order & Pricing Management Platform",
    domain: "Commerce",
    year: "2025",
    status: "In Production",
    featured: true,
    summary:
      "Order processing, pricing and inventory modules, keeping data consistent and the UI responsive under frequent stock and price updates.",
    problem:
      "High-volume stock orders with prices that change often. The UI had to stay accurate and responsive while the data moved underneath it, because a stale render shows the user the wrong price.",
    role: "Full Stack Developer — order processing, pricing and inventory modules",
    approach: [
      "Developed modules for order processing, pricing and inventory management.",
      "Implemented UI logic for high-volume orders with accurate pricing calculations and consistent data across screens.",
      "Moved API data management to TanStack Query, so frequently changing data stays reliable without unnecessary refetches or re-renders.",
    ],
    constraints: [
      "Prices change often, and a stale number on screen is a wrong number.",
      "Large order tables where every keystroke has a render cost.",
      "Several screens show the same price and must never disagree.",
    ],
    architecture: {
      caption:
        "Order, pricing and inventory screens read from a shared TanStack Query cache, keyed per query. One Axios client talks to the REST APIs for pricing, orders and stock.",
      lanes: [
        {
          label: "Browser",
          nodes: [
            { id: "orders", label: "Order processing", detail: "Editable table" },
            { id: "pricing", label: "Pricing screens", detail: "Frequent updates" },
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
          label: "Server",
          nodes: [{ id: "api", label: "REST APIs", detail: "Pricing · orders · stock" }],
        },
      ],
      edges: [
        ["orders", "query"],
        ["pricing", "query"],
        ["inventory", "query"],
        ["query", "axios"],
        ["axios", "api", "REST"],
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
        body: "On a large order table, slow interactions show up long before slow loads. Rows subscribe only to the data they render, so editing one quantity doesn't re-render the whole table.",
        postSlug: "core-web-vitals-for-dashboards",
      },
    ],
    outcome: "Pricing that keeps pace with the data, on screens that stay responsive under frequent stock and price updates.",
    metrics: [
      { label: "Data", value: "Frequent price updates" },
      { label: "Modules", value: "Orders · pricing · inventory" },
      { label: "Focus", value: "Consistent data" },
    ],
    impact: [
      { label: "Re-renders per price update (before → after)" },
      { label: "INP on the order table" },
    ],
    stack: ["React.js", "TypeScript", "TanStack Query", "Axios", "REST APIs"],
  },
  {
    id: "rembrandt-advantage",
    slug: "rembrandt-assessment-platform",
    title: "Rembrandt Advantage",
    subtitle: "Psychological Assessment Platform",
    domain: "Assessment",
    year: "2025",
    status: "In Production",
    featured: true,
    summary:
      "Dynamic report-template builder with conditional forms and API-driven rendering, supporting different report formats per client.",
    problem:
      "Every client wanted their assessment report shaped differently, with different sections, scoring narratives and conditional branches. Hard-coding each layout would have meant a release for every new client.",
    role: "Full Stack Developer — report builder and form engine",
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
          nodes: [{ id: "api", label: "REST API", detail: "Templates · responses" }],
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
    stack: ["React.js", "TypeScript", "Tailwind CSS", "REST APIs"],
  },
];

export const projects = hidePlaceholders(allProjects);

export const featuredProjects = projects.filter((project) => project.featured);

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
