export type MascotMood = "happy" | "wink";

export function mascot(mood: MascotMood = "happy", className = "mascot"): SVGSVGElement {
  const leftEye =
    mood === "wink"
      ? `<path d="M41 50q6-7 12 0" fill="none" stroke="#2b2b3c" stroke-width="4.5" stroke-linecap="round"/>`
      : `<circle cx="47" cy="50" r="5.5" fill="#2b2b3c"/><circle cx="45" cy="48" r="1.7" fill="#fffdf7"/>`;
  const wrapper = document.createElement("div");
  wrapper.innerHTML = `
    <svg class="${className}" viewBox="0 0 120 120" role="img" aria-label="拼写星球小星星" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="74" rx="49" ry="13" fill="none" stroke="#2b2b3c" stroke-width="5"/>
      <circle cx="60" cy="52" r="33" fill="#ffd166" stroke="#2b2b3c" stroke-width="5"/>
      <path d="M29 46c2-16 15-28 31-28 12 0 23 7 28 18" fill="none" stroke="#fffdf7" stroke-width="5" opacity="0.45" stroke-linecap="round"/>
      ${leftEye}
      <circle cx="73" cy="50" r="5.5" fill="#2b2b3c"/>
      <circle cx="71" cy="48" r="1.7" fill="#fffdf7"/>
      <circle cx="35" cy="60" r="6" fill="#ff8fb1" opacity="0.7"/>
      <circle cx="85" cy="60" r="6" fill="#ff8fb1" opacity="0.7"/>
      <path d="M50 63q10 9 20 0" fill="none" stroke="#2b2b3c" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="97" cy="26" r="5" fill="#58c7f3" stroke="#2b2b3c" stroke-width="3"/>
      <path d="M18 32l4 4-4 4-4-4z" fill="#ff8a5c" stroke="#2b2b3c" stroke-width="2.5" stroke-linejoin="round"/>
    </svg>
  `;
  const svg = wrapper.firstElementChild;
  if (svg === null) throw new Error("mascot svg failed to render");
  return svg as SVGSVGElement;
}
