interface AvatarProps {
  name?: string | null | undefined;
  size?: number;
  fontTheme?: string;
}
export const Avatar = ({ name , size = 12, fontTheme = "" }: AvatarProps) => {
  if (!name) {
    return (
      <button className={`bg-primary rounded-full w-${size} h-${size} flex justify-center items-center text-white font-semibold`}>
      </button>
    );
  }
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
  return (
    <button className={` bg-primary ${fontTheme} rounded-full w-${size} h-${size} flex justify-center items-center text-white font-semibold`}>
      {initials}
    </button>
  );
};

