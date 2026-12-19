import { useParams } from "react-router-dom";
import { UserProfileHeaderContainer } from "./features/userDetails/UserProfileHeaderContainer";

export function UserDetailsPage() {
  const { id } = useParams<{ id: string }>();
  return id ? <UserProfileHeaderContainer userId={id} /> : null;
}