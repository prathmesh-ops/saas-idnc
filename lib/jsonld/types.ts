/**
 * JSON-LD Schema Types for SEO
 * Comprehensive type definitions for structured data
 */

export interface Organization {
  '@context': 'https://schema.org';
  '@type': 'Organization';
  name: string;
  url: string;
  logo?: string;
  description?: string;
  email?: string;
  telephone?: string;
  address?: PostalAddress;
  sameAs?: string[];
  foundingDate?: string;
  numberOfEmployees?: string;
}

export interface PostalAddress {
  '@type': 'PostalAddress';
  streetAddress?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  addressCountry?: string;
}

export interface WebSite {
  '@context': 'https://schema.org';
  '@type': 'WebSite';
  name: string;
  url: string;
  description?: string;
  publisher?: Organization;
  potentialAction?: SearchAction;
}

export interface SearchAction {
  '@type': 'SearchAction';
  target: {
    '@type': 'EntryPoint';
    urlTemplate: string;
  };
  'query-input': string;
}

export interface WebPage {
  '@context': 'https://schema.org';
  '@type': 'WebPage';
  name: string;
  url: string;
  description?: string;
  isPartOf?: WebSite;
  breadcrumb?: BreadcrumbList;
  mainEntity?: any;
}

export interface BreadcrumbList {
  '@context': 'https://schema.org';
  '@type': 'BreadcrumbList';
  itemListElement: ListItem[];
}

export interface ListItem {
  '@type': 'ListItem';
  position: number;
  name: string;
  item?: string;
}

export interface SoftwareApplication {
  '@context': 'https://schema.org';
  '@type': 'SoftwareApplication';
  name: string;
  applicationCategory: string;
  operatingSystem?: string;
  offers?: Offer;
  aggregateRating?: AggregateRating;
  description?: string;
  url?: string;
}

export interface Offer {
  '@type': 'Offer';
  price?: string;
  priceCurrency?: string;
  availability?: string;
}

export interface AggregateRating {
  '@type': 'AggregateRating';
  ratingValue: string;
  ratingCount: string;
  bestRating?: string;
  worstRating?: string;
}

export interface FAQPage {
  '@context': 'https://schema.org';
  '@type': 'FAQPage';
  mainEntity: Question[];
}

export interface Question {
  '@type': 'Question';
  name: string;
  acceptedAnswer: Answer;
}

export interface Answer {
  '@type': 'Answer';
  text: string;
}

export interface Service {
  '@context': 'https://schema.org';
  '@type': 'Service';
  name: string;
  description: string;
  provider: Organization;
  serviceType?: string;
  areaServed?: string;
  offers?: Offer;
}

export interface Article {
  '@context': 'https://schema.org';
  '@type': 'Article';
  headline: string;
  description?: string;
  author?: Person | Organization;
  datePublished?: string;
  dateModified?: string;
  publisher?: Organization;
  image?: string;
  url?: string;
}

export interface Person {
  '@type': 'Person';
  name: string;
  email?: string;
  jobTitle?: string;
  worksFor?: Organization;
}

export type JsonLdSchema = 
  | Organization 
  | WebSite 
  | WebPage 
  | BreadcrumbList 
  | SoftwareApplication 
  | FAQPage 
  | Service 
  | Article;
