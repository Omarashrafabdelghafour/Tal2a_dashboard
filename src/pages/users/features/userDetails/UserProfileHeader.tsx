import { useState } from "react";
import type { User } from "../types";
import { BanUserButton } from "../banUser/BanUserButton";
import { colorFor, shortId } from "../utils";
import { initialsOf } from "../utils";
import { UserStatusBadge } from "@/components/ui/shared/UserStatusBadge";


export function UserProfileHeader({ user }: { user: User }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = !!user.image_url && !imageFailed;

  const body = [
    shortId(user._id),
    user.email,
    user.phoneNumber,
    user.address,
  ].filter(Boolean);

  return (
    <header className="flex flex-wrap items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-nowrap sm:gap-5 sm:p-6">
      {showImage ? (
        <img
          src={user.image_url!}
          alt=""
          onError={() => setImageFailed(true)}
          className="size-20 shrink-0 rounded-full bg-gray-100 object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className={`flex size-20 shrink-0 items-center justify-center rounded-full text-2xl font-bold ${colorFor(user._id)}`}
        >
          {initialsOf(user.username)}
        </span>
      )}

      <div className="flex flex-col flex-1 min-w-0">
        <div className="flex items-end gap-3">
          <h1 className="truncate text-3xl font-bold text-gray-900">
            {user.username}
          </h1>
          <UserStatusBadge blocked={user.blocked} />
        </div>

        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-400">
          {body.map((item, i) => (
            <span key={i} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">·</span>}
              {item}
            </span>
          ))}
        </p>
      </div>
      <BanUserButton
        mode={user.blocked ? "unban" : "ban"}
        user={{
          id: user._id,
          name: user.username,
        }}
      />
    </header>
  );
}
