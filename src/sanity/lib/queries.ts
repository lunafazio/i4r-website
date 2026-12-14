import { groq } from "next-sanity"

export const ALL_POSTS = groq`
  *[_type == "blogPost"] | order(date desc) {
    slug,
    title,
    date,
    author,
    category,
    excerpt,
    "featuredImage": featuredImage.asset->url
  }
`

export const POST_BY_SLUG = groq`
  *[_type == "blogPost" && slug.current == $slug][0] {
    slug,
    title,
    date,
    author,
    category,
    excerpt,
    "featuredImage": featuredImage.asset->url,
    "featuredImageDimensions": featuredImage.asset->metadata.dimensions,
    body
  }
`

export const POST_SLUGS = groq`
  *[_type == "blogPost"] { "slug": slug.current }
`

export const LATEST_POSTS = groq`
  *[_type == "blogPost"] | order(date desc) [0..2] {
    slug,
    title,
    date,
    author,
    category,
    excerpt,
    "featuredImage": featuredImage.asset->url
  }
`

export const ALL_PAPERS = groq`
  *[_type == "paper"] | order(number desc) {
    number,
    title,
    authors,
    repecUrl
  }
`

export const ALL_EVENTS = groq`
  *[_type == "gameEvent"] | order(date desc) {
    "id": _id,
    title,
    date,
    location,
    organizers,
    deadline,
    registrationUrl,
    status,
    description
  }
`

export const TEAM_BY_ROLE = groq`
  *[_type == "teamMember"] | order(order asc) {
    name,
    role,
    jobTitle,
    institution,
    url,
    "photo": photo.asset->url
  }
`

export const ALL_FELLOWS = groq`
  *[_type == "fellow"] | order(name asc) {
    name,
    institution,
    url
  }
`

export const FELLOW_COUNT = groq`count(*[_type == "fellow"])`

export const ALL_REPORTS = groq`
  *[_type == "replicationReport"] | order(title asc) {
    title,
    slug,
    journal,
    status,
    project,
    "keywords": coalesce(keywords, []),
    reportUrl
  }
`

export const ALL_PROJECTS = groq`
  *[_type == "project"] | order(date desc) {
    slug,
    title,
    date,
    author,
    category,
    status,
    excerpt,
    "featuredImage": featuredImage.asset->url
  }
`

export const PROJECT_BY_SLUG = groq`
  *[_type == "project" && slug.current == $slug][0] {
    slug,
    title,
    date,
    author,
    category,
    status,
    excerpt,
    "featuredImage": featuredImage.asset->url,
    "featuredImageDimensions": featuredImage.asset->metadata.dimensions,
    body
  }
`

export const PROJECT_SLUGS = groq`
  *[_type == "project"] { "slug": slug.current }
`

export const ABOUT_PAGE = groq`
  *[_type == "aboutPage"][0] {
    mainHeading,
    introParagraph,
    secondaryParagraph
  }
`
