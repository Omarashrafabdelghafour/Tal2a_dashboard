import { useNavigate } from "react-router-dom";
import { navigationLinks } from "./navigation";
import UserContainer from "../UserContainer";
import { useAuthStore } from "@/pages/auth/authStore";

export function DashboardSidebar() {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  return (
    <>
      <aside className="flex flex-col w-60 p-4">
        <div className="flex items-center gap-2 py-3 pl-6 border-b-2 border-primary">
          <img
            className="h-12 w-12"
            src="../../../public/tal2a_icon.png"
            alt="tal2a-image"
          />
          <h2 className="font-bold text-xl">TAL2A</h2>
        </div>
        <div className="mt-6 ">
          {navigationLinks.map((group) => (
            <div  key={group.items[0].title}>
              <h3 className="text-[11px] pl-3">{group.title}</h3>

              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    onClick={() => navigate(item.url)}
                    className="flex justify-between py-2 pl-3 rounded-[8px]  cursor-pointer hover:bg-secondary"
                  >
                    <div className="flex items-center  gap-2 ">
                      <Icon size={12} />
                      <span className="text-[13px] leading-5">
                        {item.title}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <UserContainer name={user?.name} role={user?.role} />
      </aside>
    </>
  );
}
