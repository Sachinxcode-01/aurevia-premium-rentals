import React from "react";
import JsonLd from "./JsonLd";
import { buildJsonLdGraph, type JsonLdNode } from "@/lib/seo/structured-data";

interface StructuredDataProps {
  nodes: JsonLdNode[];
}

export default function StructuredData({ nodes }: StructuredDataProps) {
  if (!nodes || nodes.length === 0) return null;
  return <JsonLd data={buildJsonLdGraph(nodes)} />;
}
