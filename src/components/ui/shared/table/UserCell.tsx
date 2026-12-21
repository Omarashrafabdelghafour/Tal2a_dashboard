import { useState } from "react";
import type { User } from "../../../../pages/users/features/types";
import { useNavigate } from "react-router";
import { colorFor, initialsOf } from "../../../../pages/users/features/utils";

export function UserCell({ user }: { user: Pick<User, "_id" | "username" | "image_url"> }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = !!user.image_url && !imageFailed;
  const navigate = useNavigate();
  return (
    <div onClick={()=>navigate(`/users/${user._id}`)} className="flex items-center gap-3 cursor-pointer">
      {showImage ? (
        <img
          src={user.image_url!}
          alt=""
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="size-9 shrink-0 rounded-full bg-gray-100 object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${colorFor(user._id)}`}
        >
          {initialsOf(user.username)}
        </span>
      )}
      <span  className="font-medium text-gray-900 ">{user.username}</span>
    </div>
  );
}