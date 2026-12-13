// Site-wide settings. Fill contactEmail before launch; until then the
// "Write to us" links stay out of the page rather than shipping a placeholder.
export const site = {
  name: "The Last Vegas",
  contactEmail: null as string | null,
  nav: [
    { href: "/story", label: "The story" },
    { href: "/records", label: "Records" },
    { href: "/shows", label: "Shows" },
    { href: "/pictures", label: "Pictures" },
    { href: "/band", label: "The band" },
  ],
  elsewhere: [
    { href: "https://www.instagram.com/thelastvegas/", label: "Instagram" },
    { href: "https://www.facebook.com/thelastvegas/", label: "Facebook" },
    { href: "https://www.youtube.com/@thelastvegasvideos", label: "YouTube" },
  ],
};
