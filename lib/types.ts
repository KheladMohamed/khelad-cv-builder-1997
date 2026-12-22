export type Language = "ar" | "en";
export type Experience = { id: string; role: string; company: string; location: string; start: string; end: string; description: string };
export type Education = { id: string; degree: string; school: string; location: string; year: string; details: string };
export type CVData = {
  fullName: string; title: string; email: string; phone: string; location: string; linkedin: string; website: string;
  summary: string; experiences: Experience[]; education: Education[]; skills: string; certifications: string; projects: string;
};
export const emptyCV: CVData = {
  fullName: "", title: "", email: "", phone: "", location: "", linkedin: "", website: "", summary: "",
  experiences: [], education: [], skills: "", certifications: "", projects: ""
};