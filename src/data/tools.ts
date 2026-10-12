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
]
