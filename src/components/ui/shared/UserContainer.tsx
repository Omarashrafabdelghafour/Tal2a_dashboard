import {Avatar} from "./Avatar";

interface UserContainerProps {
  name?: string | null | undefined;
  role?: string | null | undefined;
}

const UserContainer = ({ name, role }: UserContainerProps) => {
  return (
    <div className="flex items-center mt-auto mb-4 p-2">
        <Avatar name={name} />
        <div className="flex flex-col justify-center ml-3">
          <h3 className="text-[12px]">{name}</h3>
          <span className="text-[10px] text-(--paragraph)">{role}</span>
        </div>
    </div>
  )
}

export default UserContainer