export type VerificationSource = {
  title: string;
  status: string;
  url: string;
  description: string;
};
export type AcademicProfile = VerificationSource;
export type Publication = {
  title: string;
  authors: string[];
  type: string;
  year: number;
  domain: string;
  venue: string;
  publisher: string;
  doi: string;
  source: string;
  status: string;
  details: string;
  open?: string;
  summary?: string;
  date?: string;
  metadata?: {
    volume?: string;
    issue?: string;
    page?: string;
    ISBN?: string[];
    ISSN?: string[];
    "article-number"?: string;
  };
  issn?: string;
  isbn?: string;
};
export type Patent = {
  title: string;
  number: string;
  country: string;
  summary: string;
  details: string[];
  source: string;
  status: string;
  links?: string[];
};
export type Entry = [heading: string, body: string];
export type AcademicAppointment = Entry;
export type Education = Entry;
export type ResearchSupervisor = Entry;
export type Conference = Entry;
export type AcademicService = Entry;
export type Award = Entry;
export type ProfessionalMembership = Entry;
export type ResearchProject = {
  count: number;
  sponsors: string[];
  budget: string;
};
