export interface Paper {
  number: number
  title: string
  authors: string
  repecUrl?: string
  date?: string
  category?: string
}

export interface BlogPost {
  slug: string
  title: string
  date: string
  author: string
  category: string
  excerpt: string
  content: string
  featuredImage?: string
}

export interface TeamMember {
  name: string
  title: string
  institution: string
  url?: string
  photo?: string
}

export interface Fellow {
  name: string
  institution: string
  url?: string
}

export interface GameEvent {
  id: string
  title: string
  date: string
  endDate?: string
  location: string
  organizers: string
  deadline?: string
  registrationUrl?: string
  status: "upcoming" | "past"
  description: string
}

export interface ReplicationReport {
  title: string
  slug: { current: string }
  journal: string
  status: string
  /** Meta-paper or project (the sheet's replicationStatus column), if any. */
  project?: string | null
  keywords?: string[]
  reportUrl: string
}

export interface Project {
  slug: string
  title: string
  date: string
  author: string
  category: string
  status?: "ongoing" | "completed"
  excerpt: string
  featuredImage?: string
}

export interface NavItem {
  label: string
  href: string
}

export interface Sponsor {
  name: string
  logoUrl: string
  url: string
}

export interface Tool {
  title: string
  description: string
  url: string
  category: string
}
