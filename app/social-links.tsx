export const socialProfiles = {
  Instagram: "https://www.instagram.com/valthorglobal/",
  LinkedIn: "https://www.linkedin.com/company/valthor-global/",
};

export function SocialLinks() {
  return (
    <div className="social-links">
      {Object.entries(socialProfiles).map(([name, url]) => (
        <a key={name} href={url} target="_blank" rel="noopener noreferrer">
          {name} <span aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
  );
}
