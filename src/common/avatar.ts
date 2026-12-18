const avatarColors = [
  "bg-rose-600 text-white",
  "bg-amber-700 text-white",
  "bg-emerald-700 text-white",
  "bg-blue-600 text-white",
  "bg-violet-600 text-white",
  "bg-cyan-700 text-white",
];

export const getAvatar = (fullName?: string | null, email?: string | null) => {
  const name = fullName?.trim().replace(/\s+/g, " ") || email?.split("@")[0].trim() || "Your account";
  const initials = name.split(" ").slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();
  const firstLetter = name.normalize("NFD").replace(/\p{M}/gu, "").match(/\p{L}/u)?.[0].toUpperCase();
  const letterCode = firstLetter?.codePointAt(0) ?? 68;
  const colorIndex = letterCode >= 65 && letterCode <= 90 ? letterCode - 65 : letterCode;

  return { name, initials, colorClassName: avatarColors[colorIndex % avatarColors.length] };
};
