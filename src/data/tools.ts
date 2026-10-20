import { Tool } from "@/types"

export const tools: Tool[] = [
  {
    title: "Replication Package Checker",
    description:
      "An automated tool that verifies the completeness and reproducibility of replication packages submitted alongside research papers. Checks for required files, documentation, and code executability.",
    url: "https://github.com/i4replication",
    category: "Verification",
  },
  {
    title: "PII Checker",
    description:
      "PII Checker helps researchers, data editors, and repositories scan replication packages for direct PII to help mitigate such unintended disclosure before publication.",
    url: "https://piichecker.org/",
    category: "Detection",
  },
  {
    title: "repframe",
    description:
      "An R and Stata package for assessing the reproducibility, replicability, and robustness of empirical results. Produces a Reproducibility and Replicability Indicators table and the Robustness Dashboard, for single studies or pooled across many. Also available as an interactive web app.",
    url: "https://github.com/guntherbensch/repframe",
    category: "Robustness",
  },
  {
    title: "I4R Forensic System",
    description:
      "A Claude Code skill that runs a full Institute for Replication (I4R) reproducibility audit of a published paper and its replication package, and writes the comment for publication",
    url: "https://github.com/I4Replication/AI-audit-protocol",
    category: "Detection",
  },
]
