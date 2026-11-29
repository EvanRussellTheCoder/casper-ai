import { Position } from "@xyflow/react";

import { DEFAULT_EDGE_OPTIONS } from "@/lib/canvas-edge";
import {
  CANVAS_NODE_TYPE,
  DEFAULT_NODE_SIZES,
  NODE_COLORS,
  type CanvasEdge,
  type CanvasNode,
  type NodeColor,
  type NodeShape,
} from "@/types/canvas";

/** A pre-built diagram a user can import onto the canvas. */
export interface CanvasTemplate {
  id: string;
  name: string;
  description: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

/** Palette fills by name, in `NODE_COLORS` order. */
const COLOR = {
  neutral: NODE_COLORS[0].fill,
  blue: NODE_COLORS[1].fill,
  purple: NODE_COLORS[2].fill,
  orange: NODE_COLORS[3].fill,
  red: NODE_COLORS[4].fill,
  pink: NODE_COLORS[5].fill,
  green: NODE_COLORS[6].fill,
  teal: NODE_COLORS[7].fill,
} as const satisfies Record<string, NodeColor["fill"]>;

type ColorName = keyof typeof COLOR;

/** A canvas node at `(x, y)` (top-left) with the shape's default size. */
function node(
  id: string,
  shape: NodeShape,
  label: string,
  color: ColorName,
  x: number,
  y: number,
): CanvasNode {
  const size = DEFAULT_NODE_SIZES[shape];
  return {
    id,
    type: CANVAS_NODE_TYPE,
    position: { x, y },
    width: size.width,
    height: size.height,
    data: { label, color: COLOR[color], shape },
  };
}

interface EdgeOptions {
  label?: string;
  /** Side of the source node the edge leaves from. Default: right. */
  from?: Position;
  /** Side of the target node the edge enters. Default: left. */
  to?: Position;
}

/**
 * A canvas edge between two node IDs, with the same stored props as edges
 * drawn by hand. Handle IDs are the node sides (see `canvas-node.tsx`).
 */
function edge(
  source: string,
  target: string,
  { label, from = Position.Right, to = Position.Left }: EdgeOptions = {},
): CanvasEdge {
  return {
    ...DEFAULT_EDGE_OPTIONS,
    id: `${source}->${target}`,
    source,
    target,
    sourceHandle: from,
    targetHandle: to,
    data: label ? { label } : {},
  };
}

const microservices: CanvasTemplate = {
  id: "microservices",
  name: "Microservices",
  description:
    "An API gateway routing client requests to independent services, each with its own database.",
  nodes: [
    node("client", "pill", "Client", "neutral", 0, 150),
    node("gateway", "rectangle", "API Gateway", "blue", 240, 140),
    node("auth", "rectangle", "Auth Service", "purple", 480, 0),
    node("users", "rectangle", "User Service", "purple", 480, 140),
    node("orders", "rectangle", "Order Service", "purple", 480, 280),
    node("auth-db", "cylinder", "Auth DB", "teal", 720, -10),
    node("users-db", "cylinder", "Users DB", "teal", 720, 130),
    node("orders-db", "cylinder", "Orders DB", "teal", 720, 270),
  ],
  edges: [
    edge("client", "gateway", { label: "HTTPS" }),
    edge("gateway", "auth"),
    edge("gateway", "users"),
    edge("gateway", "orders"),
    edge("auth", "auth-db"),
    edge("users", "users-db"),
    edge("orders", "orders-db"),
  ],
};

const ciCdPipeline: CanvasTemplate = {
  id: "ci-cd-pipeline",
  name: "CI/CD Pipeline",
  description:
    "Commit to production: build, test, gate on results, then deploy to staging and production.",
  nodes: [
    node("commit", "pill", "Commit", "neutral", 0, 10),
    node("build", "rectangle", "Build", "blue", 220, 0),
    node("registry", "cylinder", "Artifact Registry", "purple", 240, 160),
    node("test", "rectangle", "Run Tests", "blue", 440, 0),
    node("gate", "diamond", "Tests pass?", "orange", 660, -30),
    node("notify", "rectangle", "Notify Team", "red", 650, 180),
    node("staging", "rectangle", "Deploy Staging", "green", 880, 0),
    node("production", "rectangle", "Deploy Production", "green", 1100, 0),
  ],
  edges: [
    edge("commit", "build"),
    edge("build", "registry", {
      label: "Push image",
      from: Position.Bottom,
      to: Position.Top,
    }),
    edge("build", "test"),
    edge("test", "gate"),
    edge("gate", "staging", { label: "Yes" }),
    edge("gate", "notify", {
      label: "No",
      from: Position.Bottom,
      to: Position.Top,
    }),
    edge("staging", "production", { label: "Approve" }),
  ],
};

const eventDriven: CanvasTemplate = {
  id: "event-driven",
  name: "Event-Driven System",
  description:
    "Producers publish events to a shared bus; consumers subscribe and react independently.",
  nodes: [
    node("order-service", "rectangle", "Order Service", "blue", 0, 0),
    node("payment-service", "rectangle", "Payment Service", "blue", 0, 160),
    node("event-bus", "hexagon", "Event Bus", "orange", 260, 70),
    node("inventory", "rectangle", "Inventory", "purple", 500, -40),
    node("email", "rectangle", "Email", "purple", 500, 80),
    node("analytics", "rectangle", "Analytics", "purple", 500, 200),
    node("warehouse", "cylinder", "Data Warehouse", "teal", 740, 190),
  ],
  edges: [
    edge("order-service", "event-bus", { label: "OrderPlaced" }),
    edge("payment-service", "event-bus", { label: "PaymentReceived" }),
    edge("event-bus", "inventory"),
    edge("event-bus", "email"),
    edge("event-bus", "analytics"),
    edge("analytics", "warehouse"),
  ],
};

export const CANVAS_TEMPLATES: CanvasTemplate[] = [
  microservices,
  ciCdPipeline,
  eventDriven,
];
